

export function StatCard({ title, value, icon: Icon, trend, colorClass }: any) {
  return (
    <div className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-start justify-between">
        <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${colorClass}`}>
          <Icon className="h-6 w-6" />
        </div>
        {trend && (
          <span className="flex items-center text-sm font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full">
            {trend}
          </span>
        )}
      </div>
      <div className="mt-4">
        <h3 className="text-3xl font-bold text-slate-900">{value}</h3>
        <p className="mt-1 text-sm font-medium text-slate-500">{title}</p>
      </div>
    </div>
  );
}
