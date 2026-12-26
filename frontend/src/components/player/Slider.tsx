type Props = {
  label: string;
  value: number;
  onChange: (value: number) => void;
  className: string;
  fillClassName: string;
};

/** Barra de 0 a 100, usada no progresso e no volume. */
export function Slider({ label, value, onChange, className, fillClassName }: Props) {
  return (
    <div
      className={`h-1.5 bg-white/10 rounded-full relative flex items-center has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-blue-400 has-[:focus-visible]:ring-offset-4 has-[:focus-visible]:ring-offset-black ${className}`}
    >
      <input
        type="range"
        aria-label={label}
        min="0"
        max="100"
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        // área de toque maior que a barra desenhada
        className="absolute -top-3 left-0 w-full h-[calc(100%+1.5rem)] opacity-0 cursor-pointer z-10"
      />
      <div
        className={`absolute left-0 h-full rounded-full pointer-events-none ${fillClassName}`}
        style={{ width: `${value}%` }}
      >
        <div className="absolute -right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-md" />
      </div>
    </div>
  );
}
