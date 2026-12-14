import { Search } from 'lucide-react';
import { mutedText } from '../../components/ui/styles';
import { compactField } from './fieldStyles';

interface SearchFieldProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  label: string;
}

export function SearchField({ value, onChange, placeholder, label }: SearchFieldProps) {
  return (
    <div className="relative flex-1 basis-full sm:basis-[220px] min-w-0">
      <Search className={`absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 ${mutedText}`} aria-hidden="true" />
      <input
        type="search"
        aria-label={label}
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={`${compactField} pl-8`}
      />
    </div>
  );
}
