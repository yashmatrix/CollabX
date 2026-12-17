import { LoaderCircle } from 'lucide-react';
export function Spinner({ label = 'Loading' }: { label?: string }) { return <span className="spinner-wrap"><LoaderCircle className="spin" size={18} /><span className="sr-only">{label}</span></span>; }
