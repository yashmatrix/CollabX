import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';

const LANGUAGE_MAP = {
  'javascript': 63,   // Node.js
  'python': 71,       // Python 3
  'python3': 71,
  'java': 62,
  'c': 50,            // C (GCC)
  'cpp': 54,          // C++ (GCC)
  'c++': 54,
  'csharp': 51,       // C#
  'c#': 51,
  'go': 60,
  'rust': 73,
  'ruby': 72,
  'php': 68,
  'typescript': 74,
  'swift': 83,
  'kotlin': 78,
  'bash': 46,
  'shell': 46,
};

let _io = null;
const initExecution = (io) => { _io = io; };

const pollSubmission = async (token, projectId, userId) => {
    try {
        let iterations = 0;
        const maxIterations = 30;
        let isDone = false;
        
        while (!isDone && iterations < maxIterations) {
            await new Promise(resolve => setTimeout(resolve, 1000));
            iterations++;
            
            const response = await fetch(`${process.env.JUDGE0_API_URL}/submissions/${token}?base64_encoded=false&fields=status,stdout,stderr,compile_output,exit_code,time,memory`);
            if (!response.ok) {
                console.error(`Judge0 API error: ${response.statusText}`);
                continue;
            }
            const data = await response.json();
            
            if (data.status && data.status.id <= 2) {
                // In Queue or Processing
                continue;
            }
            
            isDone = true;
            if (_io) {
                _io.to(`project:${projectId}`).emit('execution:done', {
                    userId,
                    stdout: data.stdout,
                    stderr: data.stderr,
                    compile_output: data.compile_output,
                    exit_code: data.exit_code,
                    status: data.status ? data.status.description : 'Unknown',
                    time: data.time,
                    memory: data.memory
                });
            }
        }
        
        if (!isDone && _io) {
            _io.to(`project:${projectId}`).emit('execution:done', {
                userId,
                error: 'Execution timed out'
            });
        }
    } catch (error) {
        console.error('Error polling submission:', error);
        if (_io) {
            _io.to(`project:${projectId}`).emit('execution:done', {
                userId,
                error: 'An error occurred while fetching execution results'
            });
        }
    }
};

const runCode = asyncHandler(async (req, res) => {
    const { code, language, stdin, projectId } = req.body;
    
    if (!code) {
        throw new ApiError(400, 'Code is required');
    }
    if (!language) {
        throw new ApiError(400, 'Language is required');
    }
    
    const langKey = language.toLowerCase();
    const languageId = LANGUAGE_MAP[langKey];
    
    if (!languageId) {
        throw new ApiError(400, `Language not supported. Supported languages: ${Object.keys(LANGUAGE_MAP).join(', ')}`);
    }
    
    if (!process.env.JUDGE0_API_URL) {
        throw new ApiError(500, 'JUDGE0_API_URL is not configured');
    }
    
    const response = await fetch(`${process.env.JUDGE0_API_URL}/submissions?base64_encoded=false&wait=false`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            source_code: code,
            language_id: languageId,
            stdin: stdin || '',
            cpu_time_limit: 10,
            wall_time_limit: 15,
            memory_limit: 256000
        })
    });
    
    if (!response.ok) {
        throw new ApiError(500, `Failed to submit code to Judge0: ${response.statusText}`);
    }
    
    const data = await response.json();
    const { token } = data;
    
    // Fire and forget
    pollSubmission(token, projectId, req.user._id);
    
    return res.status(200).json(new ApiResponse(200, { submitted: true, token }, 'Code submitted for execution'));
});

const killExecution = asyncHandler(async (req, res) => {
    const { token, projectId } = req.body;
    
    if (!token) {
        throw new ApiError(400, 'Token is required');
    }
    
    try {
        await fetch(`${process.env.JUDGE0_API_URL}/submissions/${token}`, {
            method: 'DELETE'
        });
    } catch (error) {
        console.error('Error killing execution:', error);
    }
    
    if (_io) {
        _io.to(`project:${projectId}`).emit('execution:killed', { token });
    }
    
    return res.status(200).json(new ApiResponse(200, null, 'Execution kill requested'));
});

export { initExecution, runCode, killExecution };