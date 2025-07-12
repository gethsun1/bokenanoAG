import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, 
  FileText, 
  Download, 
  Calendar, 
  Euro, 
  Search,
  Filter,
  Clock,
  CheckCircle,
  AlertCircle,
  Building,
  Eye
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import GlowingCard from '../components/UI/GlowingCard';
import { useToast } from '../hooks/useToast';
import Toast from '../components/UI/Toast';

interface Invoice {
  id: string;
  invoiceNumber: string;
  projectName: string;
  issueDate: string;
  dueDate: string;
  amount: number;
  status: 'draft' | 'sent' | 'paid' | 'overdue';
  items: {
    description: string;
    quantity: number;
    unitPrice: number;
    amount: number;
  }[];
}

const ClientInvoices: React.FC = () => {
  const { t } = useLanguage();
  const { toastState, hideToast, showSuccess } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [showInvoiceDetails, setShowInvoiceDetails] = useState(false);

  // Mock invoices data
  const invoices: Invoice[] = [
    {
      id: '1',
      invoiceNumber: 'INV-2024-0001',
      projectName: 'Office Building Inspection',
      issueDate: '2024-07-01',
      dueDate: '2024-07-31',
      amount: 1250.00,
      status: 'sent',
      items: [
        {
          description: 'Transport: Nelkenstrasse 2, 6060 Sarnen to Bahnhofstrasse 15, 8001 Zurich (52.5 km)',
          quantity: 52.5,
          unitPrice: 5.00,
          amount: 525.00
        },
        {
          description: 'Inspection time: 6.5 hours',
          quantity: 6.5,
          unitPrice: 200.00,
          amount: 1300.00
        }
      ]
    },
    {
      id: '2',
      invoiceNumber: 'INV-2024-0002',
      projectName: 'Warehouse Assessment',
      issueDate: '2024-06-15',
      dueDate: '2024-07-15',
      amount: 850.00,
      status: 'paid',
      items: [
        {
          description: 'Transport: Nelkenstrasse 2, 6060 Sarnen to Industriestrasse 42, 4052 Basel (65.2 km)',
          quantity: 65.2,
          unitPrice: 5.00,
          amount: 652.00
        },
        {
          description: 'Inspection time: 4.0 hours',
          quantity: 4.0,
          unitPrice: 200.00,
          amount: 800.00
        }
      ]
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return 'bg-success-100 text-success-800 dark:bg-success-900 dark:text-success-200';
      case 'sent': return 'bg-primary-100 text-primary-800 dark:bg-primary-900 dark:text-primary-200';
      case 'draft': return 'bg-warning-100 text-warning-800 dark:bg-warning-900 dark:text-warning-200';
      case 'overdue': return 'bg-error-100 text-error-800 dark:bg-error-900 dark:text-error-200';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'paid': return <CheckCircle className="h-4 w-4" />;
      case 'sent': return <Clock className="h-4 w-4" />;
      case 'draft': return <FileText className="h-4 w-4" />;
      case 'overdue': return <AlertCircle className="h-4 w-4" />;
      default: return <FileText className="h-4 w-4" />;
    }
  };

  const filteredInvoices = invoices.filter(invoice => {
    const matchesSearch = invoice.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         invoice.projectName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || invoice.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleViewInvoice = (invoice: Invoice) => {
    setSelectedInvoice(invoice);
    setShowInvoiceDetails(true);
  };

  const handleDownloadInvoice = (invoiceId: string) => {
    showSuccess('Invoice Downloaded', 'The invoice PDF has been generated and is downloading...');
  };

  const handleBack = () => {
    if (showInvoiceDetails) {
      setShowInvoiceDetails(false);
      setSelectedInvoice(null);
    } else {
      window.history.back();
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <motion.div 
        className="mb-8"
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6 }}
      >
        <div className="flex items-center space-x-4 mb-6">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleBack}
            className="p-2 rounded-lg text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
          </motion.button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              {showInvoiceDetails ? 'Invoice Details' : 'My Invoices'}
            </h1>
            <p className="text-gray-600 dark:text-gray-300">
              {showInvoiceDetails 
                ? `Invoice #${selectedInvoice?.invoiceNumber}` 
                : 'View and download your invoices'}
            </p>
          </div>
        </div>

        {!showInvoiceDetails && (
          <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
            {/* Search */}
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
              <input
                type="text"
                placeholder="Search invoices..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-dark-700 dark:text-white"
              />
            </div>

            {/* Status Filter */}
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="pl-10 pr-8 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-dark-700 dark:text-white appearance-none"
              >
                <option value="all">All Invoices</option>
                <option value="sent">Pending</option>
                <option value="paid">Paid</option>
                <option value="overdue">Overdue</option>
              </select>
            </div>
          </div>
        )}
      </motion.div>

      {/* Invoice List or Detail View */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.6 }}
      >
        {showInvoiceDetails && selectedInvoice ? (
          <GlowingCard intensity="medium">
            <div className="p-6">
              {/* Invoice Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 pb-6 border-b border-gray-200 dark:border-gray-700">
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                    {selectedInvoice.projectName}
                  </h2>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      #{selectedInvoice.invoiceNumber}
                    </span>
                    <span className={`inline-flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(selectedInvoice.status)}`}>
                      {getStatusIcon(selectedInvoice.status)}
                      <span className="capitalize">{selectedInvoice.status}</span>
                    </span>
                  </div>
                </div>
                
                <div className="mt-4 sm:mt-0">
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    <div className="flex items-center space-x-1 mb-1">
                      <Calendar className="h-4 w-4" />
                      <span>Issue Date: {new Date(selectedInvoice.issueDate).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Calendar className="h-4 w-4" />
                      <span>Due Date: {new Date(selectedInvoice.dueDate).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Invoice Items */}
              <div className="mb-6">
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
                  Invoice Items
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-200 dark:border-gray-700">
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Description</th>
                        <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Quantity</th>
                        <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Unit Price</th>
                        <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedInvoice.items.map((item, index) => (
                        <tr key={index} className="border-b border-gray-200 dark:border-gray-700">
                          <td className="px-4 py-3 text-sm text-gray-900 dark:text-white">{item.description}</td>
                          <td className="px-4 py-3 text-sm text-right text-gray-900 dark:text-white">{item.quantity.toFixed(2)}</td>
                          <td className="px-4 py-3 text-sm text-right text-gray-900 dark:text-white">CHF {item.unitPrice.toFixed(2)}</td>
                          <td className="px-4 py-3 text-sm text-right font-medium text-gray-900 dark:text-white">CHF {item.amount.toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Invoice Summary */}
              <div className="bg-gray-50 dark:bg-dark-700 p-4 rounded-lg mb-6">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-700 dark:text-gray-300">Subtotal:</span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    CHF {selectedInvoice.items.reduce((sum, item) => sum + item.amount, 0).toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-700 dark:text-gray-300">VAT (7.7%):</span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    CHF {(selectedInvoice.items.reduce((sum, item) => sum + item.amount, 0) * 0.077).toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-gray-200 dark:border-gray-600">
                  <span className="font-semibold text-gray-900 dark:text-white">Total:</span>
                  <span className="font-bold text-xl text-primary-600 dark:text-primary-400">
                    CHF {selectedInvoice.amount.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Payment Information */}
              <div className="bg-primary-50 dark:bg-primary-900/20 p-4 rounded-lg border border-primary-100 dark:border-primary-800">
                <h3 className="text-base font-medium text-primary-800 dark:text-primary-200 mb-2">
                  Payment Information
                </h3>
                <div className="text-sm text-primary-700 dark:text-primary-300 space-y-1">
                  <p><span className="font-medium">Bank:</span> UBS Switzerland AG</p>
                  <p><span className="font-medium">IBAN:</span> CH93 0076 2011 6238 5295 7</p>
                  <p><span className="font-medium">Reference:</span> {selectedInvoice.invoiceNumber}</p>
                  <p className="mt-2">Please include the invoice number in your payment reference.</p>
                </div>
              </div>

              {/* Actions */}
              <div className="mt-6 flex justify-end">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleDownloadInvoice(selectedInvoice.id)}
                  className="flex items-center space-x-2 px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
                >
                  <Download className="h-4 w-4" />
                  <span>Download PDF</span>
                </motion.button>
              </div>
            </div>
          </GlowingCard>
        ) : (
          <div className="space-y-4">
            {filteredInvoices.length > 0 ? (
              filteredInvoices.map((invoice, index) => (
                <motion.div
                  key={invoice.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1, duration: 0.3 }}
                >
                  <GlowingCard intensity="medium">
                    <div className="p-6">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between">
                        <div className="mb-4 sm:mb-0">
                          <div className="flex items-center space-x-2 mb-1">
                            <Building className="h-5 w-5 text-primary-500" />
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                              {invoice.projectName}
                            </h3>
                          </div>
                          <div className="flex flex-wrap items-center gap-3">
                            <span className="text-sm text-gray-600 dark:text-gray-400">
                              #{invoice.invoiceNumber}
                            </span>
                            <span className={`inline-flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(invoice.status)}`}>
                              {getStatusIcon(invoice.status)}
                              <span className="capitalize">{invoice.status}</span>
                            </span>
                            <span className="flex items-center space-x-1 text-sm text-gray-600 dark:text-gray-400">
                              <Calendar className="h-4 w-4" />
                              <span>Due: {new Date(invoice.dueDate).toLocaleDateString()}</span>
                            </span>
                          </div>
                        </div>
                        
                        <div className="flex flex-col items-end">
                          <div className="text-xl font-bold text-primary-600 dark:text-primary-400 mb-2">
                            CHF {invoice.amount.toFixed(2)}
                          </div>
                          <div className="flex space-x-2">
                            <motion.button
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              onClick={() => handleViewInvoice(invoice)}
                              className="flex items-center space-x-1 px-3 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
                            >
                              <Eye className="h-4 w-4" />
                              <span>View</span>
                            </motion.button>
                            
                            <motion.button
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              onClick={() => handleDownloadInvoice(invoice.id)}
                              className="flex items-center space-x-1 px-3 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-dark-700 transition-colors"
                            >
                              <Download className="h-4 w-4" />
                              <span>PDF</span>
                            </motion.button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </GlowingCard>
                </motion.div>
              ))
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center py-12"
              >
                <FileText className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                  No invoices found
                </h3>
                <p className="text-gray-600 dark:text-gray-300">
                  {searchTerm || statusFilter !== 'all' 
                    ? 'Try adjusting your search or filter criteria.'
                    : 'You don\'t have any invoices yet. They will appear here once they are issued.'
                  }
                </p>
              </motion.div>
            )}
          </div>
        )}
      </motion.div>

      {/* Toast Notifications */}
      <Toast
        isVisible={toastState.isVisible}
        onClose={hideToast}
        type={toastState.type}
        title={toastState.title}
        message={toastState.message}
        duration={toastState.duration}
      />
    </div>
  );
};

export default ClientInvoices;