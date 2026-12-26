export function ProfileStat({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  return (
    <div className="text-center group cursor-pointer">
      <p className="text-white font-black text-3xl group-hover:text-blue-400 transition-colors">
        {value}
      </p>
      <p className="text-xs text-gray-500 uppercase font-bold tracking-widest mt-2 group-hover:text-gray-400 transition-colors">
        {label}
      </p>
    </div>
  );
}
