import Modal from '../Modal';
import Badge from '../Badge';

export const TransactionDetailsModal = ({ isOpen, onClose, transaction }) => {
  if (!transaction) return null;

  const getPaymentMethodIcon = (method) => {
    const icons = {
      credit_card: '💳',
      debit_card: '🏧',
      upi: '📱',
      net_banking: '🏦',
      wallet: '👛',
    };
    return icons[method] || '💰';
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'verified':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-gray-900">Transaction Details</h2>

        {/* USER INFORMATION */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-3">
          <h3 className="font-semibold text-gray-900">User Information</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-600">Name</p>
              <p className="font-medium text-gray-900">{transaction.userId?.name || 'N/A'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Jnanagni ID</p>
              <p className="font-mono text-sm text-gray-900">{transaction.userId?.jnanagniId || 'N/A'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Email</p>
              <p className="text-gray-900 break-all">{transaction.userId?.email || 'N/A'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Phone</p>
              <p className="text-gray-900">{transaction.userId?.contactNo || 'N/A'}</p>
            </div>
          </div>
        </div>

        {/* PASS INFORMATION */}
        <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 space-y-3">
          <h3 className="font-semibold text-gray-900">Pass Information</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-600">Pass Type</p>
              <p className="font-medium text-gray-900">{transaction.passId?.name || 'N/A'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Pass Price</p>
              <p className="text-lg font-bold text-purple-600">₹{transaction.passId?.price || 0}</p>
            </div>
            <div className="col-span-2">
              <p className="text-sm text-gray-600">Description</p>
              <p className="text-gray-700">{transaction.passId?.description || 'N/A'}</p>
            </div>
          </div>
        </div>

        {/* PAYMENT INFORMATION */}
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 space-y-3">
          <h3 className="font-semibold text-gray-900">Payment Information</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-600">Amount Paid</p>
              <p className="text-2xl font-bold text-green-600">₹{transaction.amountPaid || 0}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Payment Method</p>
              <p className="flex items-center gap-2 text-gray-900">
                <span>{getPaymentMethodIcon(transaction.paymentMethod)}</span>
                <span className="capitalize">{transaction.paymentMethod?.replace('_', ' ') || 'N/A'}</span>
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Transaction ID</p>
              <p className="font-mono text-sm text-gray-900 break-all">{transaction.transactionId || 'N/A'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Status</p>
              <Badge className={getStatusColor(transaction.paymentStatus)}>
                {transaction.paymentStatus?.charAt(0).toUpperCase() +
                  transaction.paymentStatus?.slice(1) || 'Unknown'}
              </Badge>
            </div>
          </div>
        </div>

        {/* TIMELINE */}
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 space-y-3">
          <h3 className="font-semibold text-gray-900">Timeline</h3>
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <p className="text-sm text-gray-600">Order Date</p>
              <p className="font-medium text-gray-900">
                {new Date(transaction.createdAt).toLocaleString()}
              </p>
            </div>
            {transaction.updatedAt && (
              <div className="flex justify-between items-center">
                <p className="text-sm text-gray-600">Last Updated</p>
                <p className="font-medium text-gray-900">
                  {new Date(transaction.updatedAt).toLocaleString()}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* REMARKS */}
        {transaction.remarks && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <h3 className="font-semibold text-gray-900 mb-2">Remarks</h3>
            <p className="text-gray-700">{transaction.remarks}</p>
          </div>
        )}

        <button
          onClick={onClose}
          className="w-full py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 font-medium rounded-lg transition"
        >
          Close
        </button>
      </div>
    </Modal>
  );
};
