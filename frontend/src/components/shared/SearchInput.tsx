import { Search, X } from 'lucide-react';
export function SearchInput({ value, onChange, placeholder = 'Search projects', className = '' }: { value: string; onChange: (value: string) => void; placeholder?: string; className?: string }) {
  return <label className={`search-input ${className}`}><Search size={17} /><input value={value} onChange={event => onChange(event.target.value)} placeholder={placeholder} aria-label={placeholder} /><kbd>/</kbd>{value && <button className="clear-search" type="button" onClick={() => onChange('')} aria-label="Clear search"><X size={15} /></button>}</label>;
}
