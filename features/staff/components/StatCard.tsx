

export function StatCard({ title, value, icon: Icon, trend, colorClass }: any) {
  return (
    <div className="flex gap-8 rounded-3xl justify-between border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mt-1">
        <p className=" text-sm font-medium text-slate-700">{title}</p>
        <h3 className="mt-2 text-2xl font-bold text-slate-900">{value}</h3>
      </div>

      <div className="flex items-start justify-between mt-2">
        <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${colorClass}`}>
          <Icon className="h-6 w-6" />
        </div>
        {trend && (
          <span className="flex items-center text-sm font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full">
            {trend}
          </span>
        )}
      </div>
    </div>
  );
}
