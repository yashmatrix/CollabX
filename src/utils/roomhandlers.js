import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import Project from '../models/Project.js';

const roomName = (projectId) => `project:${projectId}`;

function tokensMatch(a = '', b = '') {
  const bufA = Buffer.from(String(a));
  const bufB = Buffer.from(String(b));
  return bufA.length === bufB.length && crypto.timingSafeEqual(bufA, bufB);
}

/**
 * 1) Authenticate the socket once, at connection time.
 *    Client: io(URL, { auth: { token: accessJwt } })
 */
export function socketAuth(socket, next) {
  try {
    const payload = jwt.verify(socket.handshake.auth?.token, process.env.JWT_SECRET);
    socket.data.user = { id: payload.sub, name: payload.name };
    socket.data.roles = {}; // projectId -> role, filled on join
    next();
  } catch {
    next(new Error('unauthorized'));
  }
}

export function registerRoomHandlers(io, socket) {
  /**
   * 2) join-room: membership check OR valid share token.
   *    Client: socket.emit('join-room', { projectId, token }, (res) => ...)
   */
  socket.on('join-room', async ({ projectId, token } = {}, ack = () => {}) => {
    try {
      const project = await Project.findById(projectId);
      if (!project) return ack({ ok: false, error: 'not_found' });

      const userId = socket.data.user.id;
      let role = project.getRole(userId);

      // Not a member yet -> try the share link
      if (!role) {
        const linkValid = project.shareEnabled && tokensMatch(token, project.shareToken);
        if (!linkValid) return ack({ ok: false, error: 'forbidden' });

        role = project.shareRole;

        // Atomic add: the filter prevents duplicates if they join from two tabs at once
        await Project.updateOne(
          { _id: project._id, 'collaborators.user': { $ne: userId } },
          { $push: { collaborators: { user: userId, role } } }
        );
      }

      socket.data.roles[projectId] = role;
      socket.join(roomName(projectId));

      // Presence: tell everyone else
      socket.to(roomName(projectId)).emit('user-joined', {
        userId,
        name: socket.data.user.name,
        role,
      });

      ack({ ok: true, role });
    } catch (err) {
      console.error('join-room failed', err);
      ack({ ok: false, error: 'server_error' });
    }
  });

  /**
   * 3) Enforce roles on every write. Viewers can receive updates and
   *    send awareness (cursors), but their document updates are dropped.
   */
  socket.on('yjs-update', ({ projectId, fileId, update } = {}) => {
    const role = socket.data.roles?.[projectId];
    if (role !== 'owner' && role !== 'editor') return; // silently drop
    socket.to(roomName(projectId)).emit('yjs-update', { fileId, update });
  });

  socket.on('awareness-update', ({ projectId, update } = {}) => {
    if (!socket.data.roles?.[projectId]) return; // must have joined
    socket.to(roomName(projectId)).emit('awareness-update', { update });
  });

  socket.on('leave-room', ({ projectId } = {}) => {
    socket.leave(roomName(projectId));
    delete socket.data.roles?.[projectId];
  });
}

/**
 * 4) Call this from your REST route when the owner removes a collaborator
 *    or changes their role, so the change takes effect immediately.
 */
export async function kickUserFromRoom(io, projectId, userId) {
  const sockets = await io.in(roomName(projectId)).fetchSockets();
  for (const s of sockets) {
    if (String(s.data.user?.id) === String(userId)) {
      s.leave(roomName(projectId));
      delete s.data.roles?.[projectId];
      s.emit('removed-from-project', { projectId });
    }
  }
}

/*
 * Wiring (server.js):
 *
 *   io.use(socketAuth);
 *   io.on('connection', (socket) => registerRoomHandlers(io, socket));
 *
 * With @socket.io/redis-adapter, fetchSockets() and room emits work across
 * instances, but socket.data is only guaranteed on the owning instance's
 * sockets. fetchSockets() returns RemoteSockets that carry data, so the
 * kick helper above still works; to be thorough, test it with two instances.
 */