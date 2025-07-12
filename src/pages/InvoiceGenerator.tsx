import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, 
  FileText, 
  Download, 
  Send, 
  Calendar, 
  User, 
  Building, 
  Euro, 
  Plus, 
  Trash2,
  Save,
  Check,
  Clock
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import GlowingCard from '../components/UI/GlowingCard';
import { useToast } from '../hooks/useToast';
import Toast from '../components/UI/Toast';

interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  amount: number;
  itemType: 'service' | 'transport' | 'time';
  transportClaimId?: string;
}

interface Invoice {
  id: string;
  projectId: string;
  projectName: string;
  clientName: string;
  clientEmail: string;
  invoiceNumber: string;
  invoiceDate: string;
  dueDate: string;
  subtotal: number;
  vatRate: number;
  vatAmount: number;
  totalAmount: number;
  status: 'draft' | 'sent' | 'paid';
  notes: string;
  items: InvoiceItem[];
}

const InvoiceGenerator: React.FC = () => {
  const { t } = useLanguage();
  const { adminSettings } = useAuth();
  const { toastState, hideToast, showSuccess } = useToast();
  
  const [invoice, setInvoice] = useState<Invoice>({
    id: '1',
    projectId: '1',
    projectName: 'Luxury Hotel Zurich',
    clientName: 'Hotel Zurich AG',
    clientEmail: 'manager@hotelzurich.ch',
    invoiceNumber: `${adminSettings?.invoice_prefix || 'INV'}-${new Date().getFullYear()}-0001`,
    invoiceDate: new Date().toISOString().split('T')[0],
    dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    subtotal: 0,
    vatRate: adminSettings?.vat_rate || 7.7,
    vatAmount: 0,
    totalAmount: 0,
    status: 'draft',
    notes: '',
    items: []
  });
  
  const [newItem, setNewItem] = useState<Omit<InvoiceItem, 'id'>>({
    description: '',
    quantity: 1,
    unitPrice: 0,
    amount: 0,
    itemType: 'service'
  });
  
  // Mock transport claims data
  const [transportClaims, setTransportClaims] = useState([
    {
      id: 't1',
      startAddress: 'Nelkenstrasse 2, 6060 Sarnen',
      endAddress: 'Bahnhofstrasse 15, 8001 Zurich',
      distance: 52.5,
      rate: 5.0,
      totalCost: 525.0,
      checkInTime: new Date('2024-07-15T09:00:00'),
      checkOutTime: new Date('2024-07-15T15:30:00'),
      totalMinutes: 390,
      hourlyRate: 200,
      transportHourlyRate: 150
    }
  ]);
  
  // Calculate totals whenever items change
  useEffect(() => {
    const subtotal = invoice.items.reduce((sum, item) => sum + item.amount, 0);
    const vatAmount = subtotal * (invoice.vatRate / 100);
    const totalAmount = subtotal + vatAmount;
    
    setInvoice(prev => ({
      ...prev,
      subtotal,
      vatAmount,
      totalAmount
    }));
  }, [invoice.items, invoice.vatRate]);
  
  const handleAddItem = () => {
    if (!newItem.description || newItem.quantity <= 0 || newItem.unitPrice <= 0) {
      return;
    }
    
    const amount = newItem.quantity * newItem.unitPrice;
    
    setInvoice(prev => ({
      ...prev,
      items: [
        ...prev.items,
        {
          id: Date.now().toString(),
          ...newItem,
          amount
        }
      ]
    }));
    
    // Reset new item form
    setNewItem({
      description: '',
      quantity: 1,
      unitPrice: 0,
      amount: 0,
      itemType: 'service'
    });
    
    showSuccess('Item Added', 'Invoice item has been added successfully.');
  };
  
  const handleRemoveItem = (itemId: string) => {
    setInvoice(prev => ({
      ...prev,
      items: prev.items.filter(item => item.id !== itemId)
    }));
  };
  
  const handleAddTransportClaim = (claim: any) => {
    // Add transport distance item
    const transportItem: InvoiceItem = {
      id: `transport-${Date.now()}`,
      description: `Transport: ${claim.startAddress} to ${claim.endAddress} (${claim.distance} km)`,
      quantity: claim.distance,
      unitPrice: claim.rate,
      amount: claim.totalCost,
      itemType: 'transport',
      transportClaimId: claim.id
    };
    
    // Add time tracking item if available
    let timeItem: InvoiceItem | null = null;
    if (claim.totalMinutes) {
      const hours = claim.totalMinutes / 60;
      timeItem = {
        id: `time-${Date.now()}`,
        description: `Inspection time: ${hours.toFixed(2)} hours`,
        quantity: hours,
        unitPrice: claim.hourlyRate,
        amount: hours * claim.hourlyRate,
        itemType: 'time',
        transportClaimId: claim.id
      };
    }
    
    setInvoice(prev => ({
      ...prev,
      items: [
        ...prev.items,
        transportItem,
        ...(timeItem ? [timeItem] : [])
      ]
    }));
    
    // Remove from available claims
    setTransportClaims(prev => prev.filter(c => c.id !== claim.id));
    
    showSuccess('Transport Claim Added', 'Transport claim has been added to the invoice.');
  };
  
  const handleSaveInvoice = () => {
    // In a real implementation, this would save to the database
    showSuccess('Invoice Saved', 'Invoice has been saved as a draft.');
  };
  
  const handleSendInvoice = () => {
    // In a real implementation, this would send the invoice to the client
    setInvoice(prev => ({
      ...prev,
      status: 'sent'
    }));
    
    showSuccess('Invoice Sent', 'Invoice has been sent to the client.');
  };
  
  const handleDownloadPDF = () => {
    // In a real implementation, this would generate and download a PDF
    showSuccess('PDF Generated', 'Invoice PDF has been generated and is downloading...');
  };
  
  const handleBack = () => {
    window.history.back();
  };
  
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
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
              Invoice Generator
            </h1>
            <p className="text-gray-600 dark:text-gray-300">
              Create and manage invoices for your projects
            </p>
          </div>
        </div>
      </motion.div>
      
      {/* Invoice Details */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.6 }}
        className="mb-8"
      >
        <GlowingCard intensity="medium">
          <div className="p-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6 flex items-center space-x-2">
              <FileText className="h-5 w-5 text-primary-500" />
              <span>Invoice Details</span>
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Left Column */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Project
                  </label>
                  <div className="flex items-center space-x-2">
                    <Building className="h-5 w-5 text-primary-500" />
                    <div>
                      <div className="text-gray-900 dark:text-white font-medium">{invoice.projectName}</div>
                    </div>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Client
                  </label>
                  <div className="flex items-center space-x-2">
                    <User className="h-5 w-5 text-primary-500" />
                    <div>
                      <div className="text-gray-900 dark:text-white font-medium">{invoice.clientName}</div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">{invoice.clientEmail}</div>
                    </div>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Notes
                  </label>
                  <textarea
                    value={invoice.notes}
                    onChange={(e) => setInvoice({ ...invoice, notes: e.target.value })}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-dark-700 dark:text-white resize-none"
                    placeholder="Additional notes or payment instructions..."
                  />
                </div>
              </div>
              
              {/* Right Column */}
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Invoice Number
                    </label>
                    <input
                      type="text"
                      value={invoice.invoiceNumber}
                      onChange={(e) => setInvoice({ ...invoice, invoiceNumber: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-dark-700 dark:text-white"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      VAT Rate (%)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={invoice.vatRate}
                      onChange={(e) => setInvoice({ ...invoice, vatRate: parseFloat(e.target.value) || 0 })}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-dark-700 dark:text-white"
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Invoice Date
                    </label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                      <input
                        type="date"
                        value={invoice.invoiceDate}
                        onChange={(e) => setInvoice({ ...invoice, invoiceDate: e.target.value })}
                        className="w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-dark-700 dark:text-white"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Due Date
                    </label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                      <input
                        type="date"
                        value={invoice.dueDate}
                        onChange={(e) => setInvoice({ ...invoice, dueDate: e.target.value })}
                        className="w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-dark-700 dark:text-white"
                      />
                    </div>
                  </div>
                </div>
                
                <div className="p-4 bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-800 rounded-lg">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-gray-700 dark:text-gray-300">Subtotal:</span>
                    <span className="font-medium text-gray-900 dark:text-white">CHF {invoice.subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-gray-700 dark:text-gray-300">VAT ({invoice.vatRate}%):</span>
                    <span className="font-medium text-gray-900 dark:text-white">CHF {invoice.vatAmount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between items-center pt-2 border-t border-primary-200 dark:border-primary-800">
                    <span className="font-semibold text-gray-900 dark:text-white">Total:</span>
                    <span className="font-bold text-xl text-primary-600 dark:text-primary-400">CHF {invoice.totalAmount.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </GlowingCard>
      </motion.div>
      
      {/* Invoice Items */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.6 }}
        className="mb-8"
      >
        <GlowingCard intensity="high">
          <div className="p-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6 flex items-center space-x-2">
              <Euro className="h-5 w-5 text-primary-500" />
              <span>Invoice Items</span>
            </h2>
            
            {/* Item List */}
            <div className="mb-6">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-700">
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Description</th>
                      <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Quantity</th>
                      <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Unit Price</th>
                      <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Amount</th>
                      <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {invoice.items.length > 0 ? (
                      invoice.items.map((item) => (
                        <tr key={item.id} className="border-b border-gray-200 dark:border-gray-700">
                          <td className="px-4 py-3 text-sm text-gray-900 dark:text-white">
                            <div className="flex items-center">
                              {item.itemType === 'transport' && <MapPin className="h-4 w-4 text-blue-500 mr-2" />}
                              {item.itemType === 'time' && <Clock className="h-4 w-4 text-green-500 mr-2" />}
                              {item.itemType === 'service' && <FileText className="h-4 w-4 text-purple-500 mr-2" />}
                              {item.description}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-sm text-right text-gray-900 dark:text-white">{item.quantity.toFixed(2)}</td>
                          <td className="px-4 py-3 text-sm text-right text-gray-900 dark:text-white">CHF {item.unitPrice.toFixed(2)}</td>
                          <td className="px-4 py-3 text-sm text-right font-medium text-gray-900 dark:text-white">CHF {item.amount.toFixed(2)}</td>
                          <td className="px-4 py-3 text-right">
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => handleRemoveItem(item.id)}
                              className="p-1 text-red-500 hover:text-red-700 transition-colors"
                            >
                              <Trash2 className="h-4 w-4" />
                            </motion.button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={5} className="px-4 py-6 text-center text-gray-500 dark:text-gray-400">
                          No items added yet. Add items below or import from transport claims.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
            
            {/* Add New Item Form */}
            <div className="p-4 bg-gray-50 dark:bg-dark-700 rounded-lg mb-6">
              <h3 className="text-base font-medium text-gray-900 dark:text-white mb-4">Add New Item</h3>
              <div className="grid grid-cols-1 sm:grid-cols-6 gap-4">
                <div className="sm:col-span-3">
                  <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
                    Description
                  </label>
                  <input
                    type="text"
                    value={newItem.description}
                    onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-dark-700 dark:text-white"
                    placeholder="Service description"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
                    Quantity
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={newItem.quantity}
                    onChange={(e) => setNewItem({ 
                      ...newItem, 
                      quantity: parseFloat(e.target.value) || 0,
                      amount: (parseFloat(e.target.value) || 0) * newItem.unitPrice
                    })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-dark-700 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
                    Unit Price (CHF)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={newItem.unitPrice}
                    onChange={(e) => setNewItem({ 
                      ...newItem, 
                      unitPrice: parseFloat(e.target.value) || 0,
                      amount: newItem.quantity * (parseFloat(e.target.value) || 0)
                    })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-dark-700 dark:text-white"
                  />
                </div>
                <div className="sm:col-span-1 flex items-end">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleAddItem}
                    className="w-full flex items-center justify-center space-x-1 px-3 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add</span>
                  </motion.button>
                </div>
              </div>
            </div>
            
            {/* Transport Claims */}
            {transportClaims.length > 0 && (
              <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                <h3 className="text-base font-medium text-blue-900 dark:text-blue-200 mb-4">Available Transport Claims</h3>
                
                <div className="space-y-3">
                  {transportClaims.map((claim) => (
                    <div key={claim.id} className="p-3 bg-white dark:bg-dark-800 rounded-lg border border-blue-200 dark:border-blue-800">
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="font-medium text-gray-900 dark:text-white mb-1">
                            {claim.startAddress} to {claim.endAddress}
                          </div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">
                            {claim.distance} km × CHF {claim.rate}/km = CHF {claim.totalCost.toFixed(2)}
                          </div>
                          {claim.totalMinutes > 0 && (
                            <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                              Time: {(claim.totalMinutes / 60).toFixed(2)} hours × CHF {claim.hourlyRate}/hour = 
                              CHF {((claim.totalMinutes / 60) * claim.hourlyRate).toFixed(2)}
                            </div>
                          )}
                        </div>
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => handleAddTransportClaim(claim)}
                          className="flex items-center space-x-1 px-2 py-1 bg-blue-500 text-white text-sm rounded hover:bg-blue-600 transition-colors"
                        >
                          <Plus className="h-3 w-3" />
                          <span>Add to Invoice</span>
                        </motion.button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </GlowingCard>
      </motion.div>
      
      {/* Actions */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.4, duration: 0.6 }}
        className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-4"
      >
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleSaveInvoice}
          className="flex items-center justify-center space-x-2 px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-dark-700 transition-colors"
        >
          <Save className="h-5 w-5" />
          <span>Save Draft</span>
        </motion.button>
        
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleDownloadPDF}
          className="flex items-center justify-center space-x-2 px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
        >
          <Download className="h-5 w-5" />
          <span>Download PDF</span>
        </motion.button>
        
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleSendInvoice}
          className="flex items-center justify-center space-x-2 px-6 py-3 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
          style={{
            boxShadow: '0 0 20px rgba(0, 60, 100, 0.4)'
          }}
        >
          <Send className="h-5 w-5" />
          <span>Send to Client</span>
        </motion.button>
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

export default InvoiceGenerator;