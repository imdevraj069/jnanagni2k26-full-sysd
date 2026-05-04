import Card from './Card';

export const PassAnalyticsCard = ({ 
  title, 
  value, 
  subtitle, 
  icon, 
  color = 'blue',
  trend,
  trendDirection 
}) => {
  const colorClasses = {
    blue: 'bg-blue-50 border-blue-200 text-blue-600',
    green: 'bg-green-50 border-green-200 text-green-600',
    yellow: 'bg-yellow-50 border-yellow-200 text-yellow-600',
    red: 'bg-red-50 border-red-200 text-red-600',
    purple: 'bg-purple-50 border-purple-200 text-purple-600',
  };

  return (
    <Card className={`border ${colorClasses[color]}`}>
      <div className="space-y-4">
        <div className="flex justify-between items-start">
          <div>
            <p className="text-sm font-medium text-gray-600">{title}</p>
            <p className="text-3xl font-bold mt-2">{value}</p>
            {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
          </div>
          {icon && <div className="text-4xl">{icon}</div>}
        </div>
        {trend && (
          <div className="flex items-center gap-2 pt-2 border-t border-current border-opacity-20">
            <span className={`text-sm font-medium ${trendDirection === 'up' ? 'text-green-600' : 'text-red-600'}`}>
              {trendDirection === 'up' ? '↑' : '↓'} {trend}
            </span>
            <span className="text-xs text-gray-600">from last month</span>
          </div>
        )}
      </div>
    </Card>
  );
};

export const PassStatusBreakdown = ({ transactions }) => {
  const statuses = {
    verified: transactions.filter(t => t.paymentStatus === 'verified').length,
    pending: transactions.filter(t => t.paymentStatus === 'pending').length,
    rejected: transactions.filter(t => t.paymentStatus === 'rejected').length,
  };

  const total = transactions.length || 1;

  return (
    <Card>
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Payment Status Breakdown</h3>
      <div className="space-y-4">
        {/* Verified */}
        <div>
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-gray-700">Verified</span>
            <span className="text-lg font-bold text-green-600">{statuses.verified}</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-green-600 h-2 rounded-full transition-all"
              style={{ width: `${(statuses.verified / total) * 100}%` }}
            />
          </div>
          <p className="text-xs text-gray-500 mt-1">
            {Math.round((statuses.verified / total) * 100)}% of transactions
          </p>
        </div>

        {/* Pending */}
        <div>
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-gray-700">Pending</span>
            <span className="text-lg font-bold text-yellow-600">{statuses.pending}</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-yellow-600 h-2 rounded-full transition-all"
              style={{ width: `${(statuses.pending / total) * 100}%` }}
            />
          </div>
          <p className="text-xs text-gray-500 mt-1">
            {Math.round((statuses.pending / total) * 100)}% of transactions
          </p>
        </div>

        {/* Rejected */}
        <div>
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-gray-700">Rejected</span>
            <span className="text-lg font-bold text-red-600">{statuses.rejected}</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-red-600 h-2 rounded-full transition-all"
              style={{ width: `${(statuses.rejected / total) * 100}%` }}
            />
          </div>
          <p className="text-xs text-gray-500 mt-1">
            {Math.round((statuses.rejected / total) * 100)}% of transactions
          </p>
        </div>
      </div>
    </Card>
  );
};

export const RevenueCard = ({ transactions }) => {
  const totalRevenue = transactions.reduce((sum, t) => {
    if (t.paymentStatus === 'verified') {
      return sum + (t.amountPaid || 0);
    }
    return sum;
  }, 0);

  const pendingRevenue = transactions.reduce((sum, t) => {
    if (t.paymentStatus === 'pending') {
      return sum + (t.amountPaid || 0);
    }
    return sum;
  }, 0);

  return (
    <Card>
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-green-50 rounded-lg p-4 border border-green-200">
          <p className="text-sm text-gray-600 mb-1">Verified Revenue</p>
          <p className="text-2xl font-bold text-green-600">₹{totalRevenue.toLocaleString()}</p>
        </div>
        <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-200">
          <p className="text-sm text-gray-600 mb-1">Pending Revenue</p>
          <p className="text-2xl font-bold text-yellow-600">₹{pendingRevenue.toLocaleString()}</p>
        </div>
      </div>
    </Card>
  );
};
