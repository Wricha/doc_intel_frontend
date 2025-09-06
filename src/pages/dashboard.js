import React, { useState, useRef, useEffect } from 'react';
import { Upload, FileText, MessageCircle, Send, X, Download, Eye, Bot, User, FileImage, File } from 'lucide-react';
import axios from 'axios';

const DocumentAnalysisDashboard = () => {
  const [uploadedFile, setUploadedFile] = useState(null);
  const [extractedData, setExtractedData] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);
  const [currentMessage, setCurrentMessage] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeTab, setActiveTab] = useState('upload');
  const fileInputRef = useRef(null);
  const [invoices, setInvoices] = useState([]);

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
     if (!file || !(file.type === "application/pdf" || file.type.startsWith("image/"))) {
    alert("Please upload a PDF or image file");
    return;
  }
    setUploadedFile(file);
    setIsProcessing(true);
      

    const formData= new FormData();
    formData.append("file",file);
  try{
    const response=await axios.post("http://127.0.0.1:8000/upload", formData,{
        headers:{
            "Content-Type": "multipart/form-data"
        },
    });

    setExtractedData(response.data);
    setActiveTab("data");

        
        // Add welcome message from bot
        setChatMessages([{
          id: 1,
          type: 'bot',
          message: `I've successfully processed your ${file.type.startsWith('image/') ? 'image' : 'PDF'} document. I can now answer questions about the invoice data I extracted. What would you like to know?`,
          timestamp: new Date()
        },
    ]);
      
    } catch(err){
        console.error("Upload error:", err);
    alert("Something went wrong while processing the file.");
  } finally {
    setIsProcessing(false);
  }
  };

  const handleSendMessage = () => {
    if (!currentMessage.trim()) return;

    const userMessage = {
      id: chatMessages.length + 1,
      type: 'user',
      message: currentMessage,
      timestamp: new Date()
    };

    setChatMessages(prev => [...prev, userMessage]);

    // Simulate bot response
    setTimeout(() => {
      let botResponse = "I can help you with questions about your invoice. ";
      
      if (currentMessage.toLowerCase().includes('total') || currentMessage.toLowerCase().includes('amount')) {
        botResponse = `The total amount on this invoice is $${extractedData.total}. This includes a subtotal of $${extractedData.subtotal} plus $${extractedData.tax} in taxes.`;
      } else if (currentMessage.toLowerCase().includes('vendor') || currentMessage.toLowerCase().includes('supplier')) {
        botResponse = `The vendor is ${extractedData.vendor.name}, located at ${extractedData.vendor.address}, ${extractedData.vendor.city}. You can contact them at ${extractedData.vendor.phone} or ${extractedData.vendor.email}.`;
      } else if (currentMessage.toLowerCase().includes('due') || currentMessage.toLowerCase().includes('payment')) {
        botResponse = `This invoice is due on ${extractedData.dueDate} with payment terms of ${extractedData.paymentTerms}. The invoice was issued on ${extractedData.date}.`;
      } else if (currentMessage.toLowerCase().includes('items') || currentMessage.toLowerCase().includes('products')) {
        botResponse = `This invoice contains ${extractedData.items.length} items: ${extractedData.items.map(item => item.description).join(', ')}.`;
      } else {
        botResponse = "I can help you with information about the invoice total, vendor details, due dates, items, or any other questions about the document data.";
      }

      const botMessage = {
        id: chatMessages.length + 2,
        type: 'bot',
        message: botResponse,
        timestamp: new Date()
      };

      setChatMessages(prev => [...prev, botMessage]);
    }, 1000);

    setCurrentMessage('');
  };

  const resetDashboard = () => {
    setUploadedFile(null);
    setExtractedData(null);
    setChatMessages([]);
    setCurrentMessage('');
    setActiveTab('upload');
  };

  useEffect(()=> {
    fetch("http://127.0.0.1:8000/invoices")
      .then(response => response.json())
      .then(data => {
        setInvoices(data);
      })
      .catch(error => {
        console.error("Error fetching document:", error);
      });
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <div className="bg-blue-600 p-2 rounded-lg">
                <FileText className="h-6 w-6 text-white" />
              </div>
              <h1 className="text-2xl font-bold text-gray-900">Document Analysis Dashboard</h1>
            </div>
            {uploadedFile && (
              <button
                onClick={resetDashboard}
                className="flex items-center space-x-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
              >
                <X className="h-4 w-4" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tab Navigation */}
        <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg mb-6 w-fit">
          <button
            onClick={() => setActiveTab('upload')}
            className={`px-4 py-2 rounded-md font-medium transition-colors ${
              activeTab === 'upload' 
                ? 'bg-white text-blue-600 shadow-sm' 
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            <Upload className="h-4 w-4 inline-block mr-2" />
            Upload
          </button>
          <button
            onClick={() => setActiveTab('data')}
            disabled={!extractedData}
            className={`px-4 py-2 rounded-md font-medium transition-colors ${
              activeTab === 'data' && extractedData
                ? 'bg-white text-blue-600 shadow-sm' 
                : 'text-gray-400 cursor-not-allowed'
            }`}
          >
            <Eye className="h-4 w-4 inline-block mr-2" />
            Extracted Data
          </button>
          <button
            onClick={() => setActiveTab('chat')}
            disabled={!extractedData}
            className={`px-4 py-2 rounded-md font-medium transition-colors ${
              activeTab === 'chat' && extractedData
                ? 'bg-white text-blue-600 shadow-sm' 
                : 'text-gray-400 cursor-not-allowed'
            }`}
          >
            <MessageCircle className="h-4 w-4 inline-block mr-2" />
            AI Assistant
            {chatMessages.length > 0 && (
              <span className="ml-2 bg-blue-500 text-white text-xs px-2 py-1 rounded-full">
                {chatMessages.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('invoices')}
            className={`px-4 py-2 rounded-md font-medium transition-colors ${
              activeTab === 'invoices'
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            <FileText className="h-4 w-4 inline-block mr-2" />
            Invoices
          </button>

        </div>

        {/* Upload Tab */}
        {activeTab === 'upload' && (
          <div className="bg-white rounded-xl shadow-lg p-8">
            <div className="text-center">
              <div className="mx-auto w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center mb-6">
                {isProcessing ? (
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                ) : (
                  <Upload className="h-12 w-12 text-blue-600" />
                )}
              </div>
              
              {isProcessing ? (
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">Processing Document...</h3>
                  <p className="text-gray-600">Extracting data from your document using AI</p>
                </div>
              ) : (
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    Upload Invoice or Document
                  </h3>
                  <p className="text-gray-600 mb-8">
                    Upload a PDF or image file to extract structured data and enable AI-powered analysis
                  </p>
                  
                  <div
                    className="border-2 border-dashed border-gray-300 rounded-lg p-12 hover:border-blue-400 transition-colors cursor-pointer"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <div className="flex items-center justify-center space-x-4 mb-4">
                      <FileImage className="h-8 w-8 text-gray-400" />
                      <File className="h-8 w-8 text-gray-400" />
                    </div>
                    <p className="text-lg text-gray-600 mb-2">
                      Drop your file here or click to browse
                    </p>
                    <p className="text-sm text-gray-500">
                      Supports PDF, PNG, JPEG files up to 10MB
                    </p>
                  </div>
                  
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="mt-6 bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg font-medium transition-colors"
                  >
                    Select File
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Extracted Data Tab */}
        {activeTab === 'data' && extractedData && (
          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            <div className="bg-gray-50 px-6 py-4 border-b">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">Extracted Invoice Data</h3>
                <div className="flex space-x-2">
                  <button className="flex items-center space-x-2 px-3 py-1 bg-blue-100 text-blue-700 rounded-md hover:bg-blue-200 transition-colors">
                    <Download className="h-4 w-4" />
                    <span>Export</span>
                  </button>
                </div>
              </div>
            </div>
            
            <div className="p-6 space-y-6">
              {/* Invoice Header */}
              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-gray-900 mb-3">Invoice Details</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Invoice Number:</span>
                      <span className="font-medium">{extractedData.invoiceNumber}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Date:</span>
                      <span className="font-medium">{extractedData.date}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Due Date:</span>
                      <span className="font-medium">{extractedData.dueDate}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Payment Terms:</span>
                      <span className="font-medium">{extractedData.paymentTerms}</span>
                    </div>
                  </div>
                </div>
                
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-gray-900 mb-3">Vendor Information</h4>
                  <div className="text-sm space-y-1">
                    <div className="font-medium">{extractedData?.vendor?.name || "N/A"}</div>
                    <div className="text-gray-600">{extractedData?.vendor?.address || "N/A"}</div>
                    <div className="text-gray-600">{extractedData?.vendor?.city || "N/A"}</div>
                    <div className="text-gray-600">{extractedData?.vendor?.phone || "N/A"}</div>
                    <div className="text-gray-600">{extractedData?.vendor?.email || "N/A"}</div>
                  </div>
                </div>
              </div>

              {/* Items Table */}
              <div>
                <h4 className="font-semibold text-gray-900 mb-3">Line Items</h4>
                <div className="overflow-x-auto">
                  <table className="w-full border border-gray-200 rounded-lg">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-900">Description</th>
                        <th className="px-4 py-3 text-right text-sm font-medium text-gray-900">Qty</th>
                        <th className="px-4 py-3 text-right text-sm font-medium text-gray-900">Unit Price</th>
                        <th className="px-4 py-3 text-right text-sm font-medium text-gray-900">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {extractedData?.items && extractedData.items.length > 0 ? (
                        extractedData.items.map((item, index) => (
                          <tr key={index} className="hover:bg-gray-50">
                            <td className="px-4 py-3 text-sm text-gray-900">{item.description}</td>
                            <td className="px-4 py-3 text-sm text-gray-900 text-right">{item.quantity}</td>
                            <td className="px-4 py-3 text-sm text-gray-900 text-right">${item.unitPrice?.toFixed(2)}</td>
                            <td className="px-4 py-3 text-sm text-gray-900 text-right font-medium">${item.total?.toFixed(2)}</td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="4" className="px-4 py-3 text-sm text-gray-500 text-center">
                            No items found in this invoice
                          </td>
                        </tr>
                      )}

                    </tbody>
                  </table>
                </div>
              </div>

              {/* Totals */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="space-y-2 text-sm max-w-sm ml-auto">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Subtotal:</span>
                    <span className="font-medium">
                      ${typeof extractedData?.subtotal === "number" ? extractedData.subtotal.toFixed(2) : "0.00"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Tax:</span>
                    <span className="font-medium">
                      ${typeof extractedData?.tax === "number" ? extractedData.tax.toFixed(2) : "0.00"}
                    </span>
                  </div>
                  <div className="flex justify-between border-t pt-2">
                    <span className="font-semibold text-gray-900">Total:</span>
                    <span className="font-bold text-lg">
                      ${typeof extractedData?.total === "number" ? extractedData.total.toFixed(2) : "0.00"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Chat Tab */}
        {activeTab === 'chat' && extractedData && (
          <div className="bg-white rounded-xl shadow-lg overflow-hidden h-96">
            <div className="bg-gray-50 px-6 py-4 border-b">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                <Bot className="h-5 w-5 mr-2 text-blue-600" />
                AI Assistant
              </h3>
              <p className="text-sm text-gray-600 mt-1">Ask questions about your invoice data</p>
            </div>
            
            <div className="flex flex-col h-80">
              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {chatMessages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`flex items-start space-x-2 max-w-sm ${message.type === 'user' ? 'flex-row-reverse space-x-reverse' : ''}`}>
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        message.type === 'user' ? 'bg-blue-600' : 'bg-gray-200'
                      }`}>
                        {message.type === 'user' ? (
                          <User className="h-4 w-4 text-white" />
                        ) : (
                          <Bot className="h-4 w-4 text-gray-600" />
                        )}
                      </div>
                      <div className={`px-3 py-2 rounded-lg ${
                        message.type === 'user' 
                          ? 'bg-blue-600 text-white' 
                          : 'bg-gray-100 text-gray-900'
                      }`}>
                        <p className="text-sm">{message.message}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              {/* Input */}
              <div className="border-t p-4">
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={currentMessage}
                    onChange={(e) => setCurrentMessage(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                    placeholder="Ask about vendor details, totals, due dates..."
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    onClick={handleSendMessage}
                    disabled={!currentMessage.trim()}
                    className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white p-2 rounded-lg transition-colors"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'invoices' && (
          <div className="p-6 bg-white rounded-xl shadow-lg">
            <h2 className="text-2xl font-bold mb-4">Invoices</h2>

            <div className="overflow-x-auto rounded-lg shadow">
              <table className="min-w-full border border-gray-300">
                <thead className="bg-gray-100 text-gray-700">
                  <tr>
                    <th className="px-4 py-2 text-left">Invoice No.</th>
                    <th className="px-4 py-2 text-left">Date</th>
                    <th className="px-4 py-2 text-left">Vendor</th>
                    <th className="px-4 py-2 text-left">Total</th>
                    <th className="px-4 py-2 text-left">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {(invoices || []).length > 0 ? (
                    invoices.map((invoice, index) => (
                      <tr
                        key={index}
                        className="border-b hover:bg-gray-50 transition"
                      >
                        <td className="px-4 py-2">{invoice.invoiceNumber}</td>
                        <td className="px-4 py-2">{invoice.date}</td>
                        <td className="px-4 py-2">{invoice.vendor?.name}</td>
                        <td className="px-4 py-2 font-semibold text-green-700">
                          {invoice.total}
                        </td>
                        <td className="px-4 py-2">
                          <button className="px-3 py-1 bg-blue-500 text-white rounded-md hover:bg-blue-600">
                            View
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan="5"
                        className="text-center px-4 py-6 text-gray-500"
                      >
                        No invoices found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
              </div>
            </div>
        )} 
  
      </div>
    </div>
  );
};

export default DocumentAnalysisDashboard;