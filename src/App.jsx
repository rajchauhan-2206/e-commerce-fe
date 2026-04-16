import { useState, useEffect } from 'react';
import axios from 'axios';
import { Database, Send, AlertCircle, CheckCircle2, Package, Truck, LayoutTemplate, LayoutDashboard, Plus, X, ArrowLeft, Calendar, Globe, Key, Users, ArrowRight, Search, ChevronDown } from 'lucide-react';

const API_BASE = '/api';

const CustomSelect = ({ label, icon: Icon, options, value, onChange, placeholder, name }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredOptions = options.filter(opt => 
    opt.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const selectedOption = options.find(opt => opt.id.toString() === value.toString());

  return (
    <div className="form-group" style={{ position: 'relative' }}>
      <label className="form-label">
        <Icon size={16} style={{ marginBottom: '-3px', marginRight: '6px' }} /> {label}
      </label>
      
      <div 
        onClick={() => setIsOpen(!isOpen)}
        className="form-control" 
        style={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between', 
          cursor: 'pointer',
          backgroundColor: 'white',
          border: isOpen ? '1px solid var(--primary)' : '1px solid var(--border)',
          boxShadow: isOpen ? '0 0 0 3px rgba(0, 90, 156, 0.1)' : 'none'
        }}
      >
        <span style={{ color: selectedOption ? 'var(--text-primary)' : 'var(--text-muted)', fontWeight: selectedOption ? 600 : 400 }}>
          {selectedOption ? selectedOption.name : placeholder}
        </span>
        <ChevronDown size={18} style={{ 
          transition: 'transform 0.3s ease', 
          transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
          color: 'var(--text-muted)'
        }} />
      </div>

      {isOpen && (
        <>
          <div 
            style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 998 }} 
            onClick={() => { setIsOpen(false); setSearchTerm(''); }}
          />
          <div style={{ 
            position: 'absolute', 
            top: 'calc(100% + 8px)', 
            left: 0, 
            right: 0, 
            backgroundColor: 'white', 
            borderRadius: '12px', 
            boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1), 0 8px 10px -6px rgba(0,0,0,0.05)', 
            border: '1px solid var(--border)',
            zIndex: 999,
            overflow: 'hidden',
            animation: 'slideUp 0.2s ease-out'
          }}>
            <div style={{ padding: '8px', borderBottom: '1px solid var(--border)', backgroundColor: 'rgba(0,0,0,0.01)' }}>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <Search size={14} style={{ position: 'absolute', left: '10px', color: 'var(--text-muted)' }} />
                <input 
                  autoFocus
                  type="text" 
                  placeholder="Search..." 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onClick={(e) => e.stopPropagation()}
                  style={{ 
                    width: '100%', 
                    padding: '8px 8px 8px 32px', 
                    border: '1px solid var(--border)', 
                    borderRadius: '8px', 
                    fontSize: '0.85rem',
                    outline: 'none'
                  }} 
                />
              </div>
            </div>
            <div style={{ maxHeight: '250px', overflowY: 'auto', padding: '4px' }}>
              {filteredOptions.length > 0 ? (
                filteredOptions.map((opt) => (
                  <div 
                    key={opt.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      onChange({ target: { name, value: opt.id } });
                      setIsOpen(false);
                      setSearchTerm('');
                    }}
                    style={{ 
                      padding: '10px 12px', 
                      borderRadius: '8px', 
                      cursor: 'pointer',
                      fontSize: '0.9rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      color: value.toString() === opt.id.toString() ? 'var(--primary)' : 'var(--text-primary)',
                      backgroundColor: value.toString() === opt.id.toString() ? 'rgba(0, 90, 156, 0.05)' : 'transparent',
                      fontWeight: value.toString() === opt.id.toString() ? 700 : 500,
                      transition: 'all 0.2s'
                    }}
                    className="hover-row"
                  >
                    {opt.name}
                    {value.toString() === opt.id.toString() && <CheckCircle2 size={14} />}
                  </div>
                ))
              ) : (
                <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  No matches found
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

const PLATFORMS = [
  'Amazon', 'Shopify', 'WooCommerce', 'Magento', 'BigCommerce',
  'Ebay', 'Walmart', 'Etsy', 'AliExpress', 'Flipkart'
];

function ProductView({ suppliers, products }) {
  const [formData, setFormData] = useState({
    supplierId: '',
    productId: '',
    source: PLATFORMS[0],
    keysText: '',
  });

  const [loading, setLoading] = useState(false);
  const [responseMsg, setResponseMsg] = useState(null);

  // Auto-dismiss success toast after 5 seconds
  useEffect(() => {
    if (responseMsg && responseMsg.type === 'success') {
      const timer = setTimeout(() => {
        setResponseMsg(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [responseMsg]);

  // Set default values when data loads
  useEffect(() => {
    if (suppliers.length > 0 && !formData.supplierId) {
      setFormData(prev => ({ ...prev, supplierId: suppliers[0].id }));
    }
    if (products.length > 0 && !formData.productId) {
      setFormData(prev => ({ ...prev, productId: products[0].id }));
    }
  }, [suppliers, products, formData.supplierId, formData.productId]);

  const handleChange = (e) => {
    let { name, value } = e.target;
    if (name === 'keysText') {
      // Remove spaces and tabs but preserve casing and delimiters
      value = value.replace(/[ \t]+/g, '');
    }
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResponseMsg(null);

    try {
      const parsedKeys = formData.keysText
        .split(/[\n,]+/)
        .map(k => k.trim())
        .filter(k => k.length > 0);

      const payload = {
        supplierId: parseInt(formData.supplierId) || 0,
        productId: parseInt(formData.productId) || 0,
        source: formData.source,
        keys: parsedKeys
      };

      const res = await axios.post(`${API_BASE}/product-items/process`, payload);
      const resData = res.data;
      
      setResponseMsg({
        type: resData.data && resData.data.length > 0 ? 'redirect' : 'success',
        data: resData,
        totalSubmitted: parsedKeys.length
      });

      if (!resData.data || resData.data.length === 0) {
        setFormData(prev => ({ ...prev, keysText: '' }));
      }
    } catch (err) {
      setResponseMsg({
        type: 'error',
        data: err.response?.data || { error: err.message || 'An unknown error occurred.' }
      });
    } finally {
      setLoading(false);
    }
  };

  if (responseMsg && responseMsg.type === 'redirect') {
    return (
      <div style={{ animation: 'fadeIn 0.3s ease-out' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem' }}>
          <div>
            <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0, letterSpacing: '-0.02em' }}>Pipeline Results</h2>
            <p style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>Detailed breakdown of your key processing attempt</p>
          </div>
          <button 
            onClick={() => {
              setResponseMsg(null);
            }}
            className="hover-scale"
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '8px', 
              padding: '0.75rem 1.25rem', 
              backgroundColor: 'white', 
              border: '1px solid var(--border)', 
              borderRadius: '10px', 
              fontWeight: 700, 
              color: 'var(--text-primary)',
              cursor: 'pointer',
              boxShadow: '0 2px 4px rgba(0,0,0,0.02)'
            }}
          >
            <ArrowLeft size={18} /> Return to Form
          </button>
        </div>

        <div className="card" style={{ padding: '0', overflow: 'hidden', border: '1px solid var(--border)' }}>
          {/* Result Summary Bar */}
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'space-between', 
            padding: '1.5rem 2rem', 
            backgroundColor: 'rgba(0, 90, 156, 0.02)',
            borderBottom: '1px solid var(--border)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
              <div style={{ 
                width: '56px', 
                height: '56px', 
                borderRadius: '16px', 
                backgroundColor: 'var(--primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                boxShadow: `0 8px 16px rgba(0, 90, 156, 0.2)`
              }}>
                {responseMsg.type === 'redirect' ? <AlertCircle size={28} /> : <CheckCircle2 size={28} />}
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800 }}>{responseMsg.data?.message}</h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '4px', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                   <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Calendar size={14} /> {new Date(responseMsg.data?.timestamp).toLocaleDateString()}</div>
                   <div style={{ width: '4px', height: '4px', borderRadius: '50%', backgroundColor: 'var(--border)' }}></div>
                   <div>Ref: {responseMsg.data?.timestamp?.split('.')[1] || 'PROC-01'}</div>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '1.5rem' }}>
              <div style={{ padding: '0.75rem 1.5rem', backgroundColor: 'white', border: '1px solid var(--border)', borderRadius: '12px', textAlign: 'center' }}>
                <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '4px' }}>Duplicates Found</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--danger)' }}>{responseMsg.data?.data?.length || 0}</div>
              </div>
              <div style={{ padding: '0.75rem 1.5rem', backgroundColor: 'white', border: '1px solid var(--border)', borderRadius: '12px', textAlign: 'center' }}>
                <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '4px' }}>Total Submitted</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--primary)' }}>{responseMsg.totalSubmitted || responseMsg.data?.data?.length}</div>
              </div>
            </div>
          </div>

          {/* Detailed Table */}
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '1200px' }}>
              <thead>
                <tr style={{ backgroundColor: 'var(--surface)' }}>
                  <th rowSpan="2" style={{ padding: '1.25rem 2rem', textAlign: 'left', color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: '2px solid var(--border)' }}>Product Key</th>
                  <th colSpan="3" style={{ padding: '0.75rem', textAlign: 'center', backgroundColor: 'rgba(239, 68, 68, 0.04)', color: 'var(--danger)', fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', borderLeft: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>Existing Database Record</th>
                  <th colSpan="3" style={{ padding: '0.75rem', textAlign: 'center', backgroundColor: 'rgba(0, 90, 156, 0.04)', color: 'var(--primary)', fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', borderLeft: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>New Submission Data</th>
                  <th rowSpan="2" style={{ padding: '1rem', textAlign: 'left', color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'uppercase', borderLeft: '1px solid var(--border)', borderBottom: '2px solid var(--border)' }}>Date Match</th>
                </tr>
                <tr style={{ backgroundColor: 'white' }}>
                  {/* Old Cols */}
                  <th style={{ padding: '1rem', textAlign: 'left', borderLeft: '1px solid var(--border)', borderBottom: '2px solid var(--border)', fontSize: '0.8rem', color: 'var(--text-muted)' }}>Supplier</th>
                  <th style={{ padding: '1rem', textAlign: 'left', borderBottom: '2px solid var(--border)', fontSize: '0.8rem', color: 'var(--text-muted)' }}>Product</th>
                  <th style={{ padding: '1rem', textAlign: 'left', borderBottom: '2px solid var(--border)', fontSize: '0.8rem', color: 'var(--text-muted)' }}>Source</th>
                  {/* New Cols */}
                  <th style={{ padding: '1rem', textAlign: 'left', borderLeft: '1px solid var(--border)', borderBottom: '2px solid var(--border)', fontSize: '0.8rem', color: 'var(--text-muted)' }}>Supplier</th>
                  <th style={{ padding: '1rem', textAlign: 'left', borderBottom: '2px solid var(--border)', fontSize: '0.8rem', color: 'var(--text-muted)' }}>Product</th>
                  <th style={{ padding: '1rem', textAlign: 'left', borderBottom: '2px solid var(--border)', fontSize: '0.8rem', color: 'var(--text-muted)' }}>Source</th>
                </tr>
              </thead>
              <tbody>
                {responseMsg.data?.data?.map((item, idx) => (
                  <tr key={idx} style={{ borderBottom: '1px solid var(--border)', transition: 'background 0.2s' }} className="hover-row">
                    <td style={{ padding: '1.25rem 2rem', fontWeight: 700, color: 'var(--primary)', fontSize: '0.95rem' }}>{item.duplicateKey}</td>
                    
                    {/* Old Values */}
                    <td style={{ padding: '1rem', borderLeft: '1px solid var(--border)', color: 'var(--text-secondary)', fontWeight: 500 }}>{item.oldSupplierName}</td>
                    <td style={{ padding: '1rem', color: 'var(--text-secondary)' }}>{item.oldProductName}</td>
                    <td style={{ padding: '1rem' }}>
                      <span style={{ fontSize: '0.7rem', padding: '3px 8px', backgroundColor: 'rgba(0,0,0,0.06)', borderRadius: '6px', fontWeight: 600 }}>{item.oldSource}</span>
                    </td>
                    
                    {/* New Values */}
                    <td style={{ padding: '1rem', borderLeft: '1px solid var(--border)', color: 'var(--primary)', fontWeight: 700 }}>{item.newSupplierName}</td>
                    <td style={{ padding: '1rem', color: 'var(--text-secondary)' }}>{item.newProductName}</td>
                    <td style={{ padding: '1rem' }}>
                      <span style={{ fontSize: '0.7rem', padding: '3px 8px', backgroundColor: 'rgba(0, 90, 156, 0.08)', color: 'var(--primary)', borderRadius: '6px', fontWeight: 700 }}>{item.newSource}</span>
                    </td>

                    <td style={{ padding: '1rem', borderLeft: '1px solid var(--border)', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                        <span>Old: {item.oldCreatedDate?.split('T')[0]}</span>
                        <span style={{ color: 'var(--primary)' }}>New: {item.newCreatedDate?.split('T')[0]}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="view-container">
      {responseMsg && responseMsg.type === 'success' && (
        <div style={{ 
          position: 'fixed',
          top: '24px',
          right: '24px',
          zIndex: 1000,
          animation: 'slideInRight 0.4s cubic-bezier(0.18, 0.89, 0.32, 1.28)',
          backgroundColor: 'white',
          borderRadius: '16px',
          padding: '1rem',
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
          border: '1px solid var(--border)',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          minWidth: '280px',
          maxWidth: '350px'
        }}>
          <div style={{ backgroundColor: 'var(--primary)', color: 'white', padding: '8px', borderRadius: '10px', display: 'flex', boxShadow: '0 4px 6px -1px rgba(0, 90, 156, 0.3)' }}>
            <CheckCircle2 size={20} />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 800, color: 'var(--text-primary)', fontSize: '0.9rem', lineHeight: '1.2' }}>Success</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '1px' }}>Processed {responseMsg.totalSubmitted} keys.</div>
          </div>
          <button 
            onClick={() => setResponseMsg(null)}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: '2px' }}
            className="hover-scale"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {responseMsg && responseMsg.type === 'error' && (
        <div style={{ 
          position: 'fixed',
          top: '24px',
          right: '24px',
          zIndex: 1000,
          animation: 'slideInRight 0.4s cubic-bezier(0.18, 0.89, 0.32, 1.28)',
          backgroundColor: 'white',
          borderRadius: '16px',
          padding: '1rem',
          boxShadow: '0 20px 25px -5px rgba(239, 68, 68, 0.15)',
          border: '1px solid rgba(239, 68, 68, 0.1)',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          minWidth: '280px',
          maxWidth: '350px'
        }}>
           <div style={{ backgroundColor: 'var(--danger)', color: 'white', padding: '8px', borderRadius: '10px', display: 'flex' }}>
             <AlertCircle size={20} />
           </div>
           <div style={{ flex: 1 }}>
             <div style={{ fontWeight: 800, color: 'var(--danger)', fontSize: '0.9rem' }}>Failed</div>
             <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '1px' }}>{responseMsg.data?.message || 'Error occurred.'}</div>
           </div>
           <button onClick={() => setResponseMsg(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
             <X size={18} />
           </button>
        </div>
      )}

      <div className="dashboard-header">
        <h1 className="dashboard-title flex items-center justify-center gap-3">
          <Package size={36} color="var(--primary)" /> Product Keys Pipeline
        </h1>
        <p className="dashboard-subtitle">Configure mapping and process product item keys</p>
      </div>

      <div className="card max-w-card mx-auto">
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <CustomSelect 
              label="Supplier"
              icon={Users}
              name="supplierId"
              value={formData.supplierId}
              placeholder="Select Supplier"
              options={suppliers.length > 0 ? suppliers.map(s => ({ id: s.id, name: s.name })) : [{ id: '0', name: 'Default Supplier' }]}
              onChange={handleChange}
              required
            />

            <CustomSelect 
              label="Product"
              icon={Package}
              name="productId"
              value={formData.productId}
              placeholder="Select Product"
              options={products.length > 0 ? products.map(p => ({ id: p.id, name: p.name })) : [{ id: '0', name: 'Default Product' }]}
              onChange={handleChange}
              required
            />
          </div>

          <CustomSelect 
            label="Source Platform"
            icon={Globe}
            name="source"
            value={formData.source}
            placeholder="Select Source"
            options={PLATFORMS.map(p => ({ id: p, name: p }))}
            onChange={handleChange}
            required
          />

          <div className="form-group">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
              <label className="form-label" style={{ margin: 0 }}>
                <Key size={16} style={{ marginBottom: '-3px', marginRight: '6px' }} /> Product Keys (Comma or Newline separated)
              </label>
              {(() => {
                const rawKeys = formData.keysText.split(/[\n,]+/).map(k => k.trim()).filter(k => k.length > 0);
                const lowerKeys = rawKeys.map(k => k.toLowerCase());
                const hasDuplicates = new Set(lowerKeys).size !== lowerKeys.length;
                if (hasDuplicates) {
                  return (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--danger)', fontSize: '0.85rem', fontWeight: 600 }}>
                        <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--danger)', boxShadow: '0 0 0 2px rgba(239, 68, 68, 0.2)' }}></div>
                        Duplicates detected
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const seen = new Set();
                          const uniqueKeys = [];
                          rawKeys.forEach(k => {
                            if (!seen.has(k.toLowerCase())) {
                              seen.add(k.toLowerCase());
                              uniqueKeys.push(k);
                            }
                          });
                          setFormData(prev => ({ ...prev, keysText: uniqueKeys.join('\n') }));
                        }}
                        style={{
                          padding: '2px 8px',
                          fontSize: '0.75rem',
                          backgroundColor: 'rgba(239, 68, 68, 0.1)',
                          color: 'var(--danger)',
                          border: '1px solid var(--danger)',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          fontWeight: 600,
                          transition: 'all 0.2s'
                        }}
                        className="hover-scale"
                      >
                        Remove Duplicates
                      </button>
                    </div>
                  );
                }
                return null;
              })()}
            </div>
            <textarea
              className="form-control"
              name="keysText"
              placeholder="e.g. KEY12345&#10;KEY67890"
              value={formData.keysText}
              onChange={handleChange}
              required
              style={{ minHeight: '120px' }}
            />
            {(() => {
              const keys = formData.keysText.split(/[\n,]+/).map(k => k.trim()).filter(k => k.length > 0);
              const lowerKeys = keys.map(k => k.toLowerCase());
              const duplicates = lowerKeys.filter((item, index) => lowerKeys.indexOf(item) !== index);
              const uniqueDuplicates = Array.from(new Set(duplicates));

              if (uniqueDuplicates.length > 0) {
                return (
                  <div style={{
                    marginTop: '12px',
                    padding: '12px',
                    backgroundColor: 'rgba(239, 68, 68, 0.03)',
                    borderRadius: '8px',
                    border: '1px dashed rgba(239, 68, 68, 0.2)',
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '8px'
                  }}>
                    {uniqueDuplicates.map((key, idx) => (
                      <div key={idx} style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        fontSize: '0.75rem',
                        color: 'var(--danger)',
                        backgroundColor: 'white',
                        padding: '4px 10px',
                        borderRadius: '6px',
                        boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
                        border: '1px solid rgba(239, 68, 68, 0.1)'
                      }}>
                        <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'var(--danger)' }}></div>
                        <span style={{ fontWeight: 600 }}>{key}</span>
                      </div>
                    ))}
                  </div>
                );
              }
              return null;
            })()}
          </div>

          <button type="submit" className="submit-btn" disabled={loading}>
            {loading ? <div className="loader"></div> : <><Send size={18} /> Process Keys</>}
          </button>
        </form>
      </div>
    </div>
  );
}

function ProductListView({ data, setProducts, suppliers }) {
  const [showModal, setShowModal] = useState(false);
  const [successDialog, setSuccessDialog] = useState(false);
  const [formData, setFormData] = useState({ name: '', version: '', description: '' });
  const [loading, setLoading] = useState(false);
  const [selectedSupplierId, setSelectedSupplierId] = useState('');
  const [fetching, setFetching] = useState(false);
  const [msg, setMsg] = useState(null);

  // Effect to fetch products when supplier filter changes
  useEffect(() => {
    const fetchFiltered = async () => {
      if (!selectedSupplierId) return;
      setFetching(true);
      try {
        const res = await axios.get(`${API_BASE}/products/supplier/${selectedSupplierId}`);
        setProducts(res.data?.data || []);
      } catch (err) {
        console.error("Fetch failed", err);
      } finally {
        setFetching(false);
      }
    };
    fetchFiltered();
  }, [selectedSupplierId, setProducts]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg(null);
    try {
      const res = await axios.post(`${API_BASE}/products/add`, formData);
      setMsg({ type: 'success', text: 'Product added successfully!' });
      const newId = res.data?.data || Math.floor(Math.random() * 1000);
      setProducts(prev => [...prev, { id: newId, name: formData.name, version: formData.version, description: formData.description }]);
      // Close form and show static success dialog
      setShowModal(false);
      setSuccessDialog(true);
      setFormData({ name: '', version: '', description: '' });
      setMsg(null);
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.error || err.message || 'Failed to add product.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="view-container">
      <div className="dashboard-header" style={{ position: 'relative' }}>
        <h1 className="dashboard-title flex items-center justify-center gap-3">
          <Package size={36} color="var(--primary)" /> Products
        </h1>
        <p className="dashboard-subtitle">Manage all backend product mappings</p>
        <button
          className="submit-btn"
          style={{ position: 'absolute', right: 0, top: '10px', width: 'auto', margin: 0, padding: '0.5rem 1rem' }}
          onClick={() => setShowModal(true)}
        >
          <Plus size={18} /> Add Product
        </button>
      </div>

      <div className="card max-w-card mx-auto" style={{ marginBottom: '1.5rem', padding: '1.5rem', position: 'relative', zIndex: 10 }}>
        <div className="flex items-center gap-4">
          <div style={{ flex: 1 }}>
            <CustomSelect 
              label="Filter by Supplier"
              icon={Users}
              name="selectedSupplierId"
              value={selectedSupplierId}
              placeholder="-- All Products --"
              options={suppliers.length > 0 ? suppliers.map(s => ({ id: s.id, name: s.name })) : []}
              onChange={(e) => setSelectedSupplierId(e.target.value)}
            />
          </div>
          <div style={{ flex: 2 }}></div>
        </div>
      </div>

      <div className="card max-w-card mx-auto" style={{ position: 'relative', zIndex: 1 }}>
        {fetching ? (
          <div className="flex justify-center p-8"><div className="loader" style={{ width: '40px', height: '40px' }}></div></div>
        ) : data.length > 0 ? (
          <table className="data-table">
            <thead>
              <tr>
                <th>Sr No.</th>
                <th>Product Name</th>
                <th>Version</th>
              </tr>
            </thead>
            <tbody>
              {data.map((p, index) => (
                <tr key={p.id}>
                  <td>{index + 1}</td>
                  <td className="font-semibold">{p.name}</td>
                  <td style={{ color: 'var(--text-muted)' }}>{p.version || 'v1.0'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="empty-state">
            <Database size={48} className="empty-icon" />
            <p>No products found in backend.</p>
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content card" style={{ position: 'relative' }}>
            <button
              style={{ position: 'absolute', top: '1.25rem', right: '1.25rem', background: 'none', border: 'none', cursor: 'pointer', padding: '0.5rem', display: 'flex', transition: 'all 0.2s', zIndex: 10 }}
              onClick={() => setShowModal(false)}
              className="hover-scale"
            >
              <X size={24} color="var(--text-secondary)" />
            </button>
            <div className="flex items-center" style={{ marginBottom: '1.5rem' }}>
              <h2 className="font-semibold" style={{ fontSize: '1.25rem', color: 'var(--text-primary)' }}>Add New Product</h2>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Name</label>
                <input className="form-control" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">Version</label>
                <input className="form-control" value={formData.version} onChange={e => setFormData({ ...formData, version: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea className="form-control" style={{ minHeight: '80px' }} value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} required />
              </div>

              {msg && (
                <div className={`response-message ${msg.type}`} style={{ marginTop: '0', marginBottom: '1rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600 }}>
                    {msg.type === 'success' ? <CheckCircle2 size={18} color="var(--primary)" /> : <AlertCircle size={18} color="var(--danger)" />}
                    {msg.text}
                  </div>
                </div>
              )}

              <button type="submit" className="submit-btn" disabled={loading}>
                {loading ? <div className="loader"></div> : 'Save Product'}
              </button>
            </form>
          </div>
        </div>
      )}

      {successDialog && (
        <div className="modal-overlay" style={{ zIndex: 110 }}>
          <div className="modal-content card" style={{ maxWidth: '400px', textAlign: 'center', padding: '2rem' }}>
            <div className="flex justify-center" style={{ marginBottom: '1.5rem' }}>
              <div style={{ backgroundColor: 'rgba(0, 90, 156, 0.1)', padding: '1rem', borderRadius: '50%' }}>
                <CheckCircle2 size={48} color="var(--primary)" />
              </div>
            </div>
            <h2 className="font-semibold" style={{ fontSize: '1.5rem', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>Success!</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>Product added successfully to the catalog.</p>
            <button
              className="submit-btn"
              onClick={() => setSuccessDialog(false)}
              style={{ margin: 0 }}
            >
              OK, Got it
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function SupplierView({ data, setSuppliers }) {
  const [showModal, setShowModal] = useState(false);
  const [successDialog, setSuccessDialog] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', mobileNo: '' });
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg(null);
    try {
      const res = await axios.post(`${API_BASE}/suppliers/add`, formData);
      const newId = res.data?.data || Math.floor(Math.random() * 1000);
      setSuppliers(prev => [...prev, { id: newId, ...formData }]);

      // Close form and show static success dialog
      setShowModal(false);
      setSuccessDialog(true);
      setFormData({ name: '', email: '', mobileNo: '' });
      setMsg(null);
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.error || err.message || 'Failed to add supplier.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="view-container">
      <div className="dashboard-header" style={{ position: 'relative' }}>
        <h1 className="dashboard-title flex items-center justify-center gap-3">
          <Truck size={36} color="var(--primary)" /> Suppliers List
        </h1>
        <p className="dashboard-subtitle">Manage your supplier network</p>
        <button
          className="submit-btn"
          style={{ position: 'absolute', right: 0, top: '10px', width: 'auto', margin: 0, padding: '0.5rem 1rem' }}
          onClick={() => setShowModal(true)}
        >
          <Plus size={18} /> New Supplier
        </button>
      </div>

      <div className="card max-w-card mx-auto">
        {data.length > 0 ? (
          <table className="data-table">
            <thead>
              <tr>
                <th>Sr No.</th>
                <th>Supplier Name</th>
              </tr>
            </thead>
            <tbody>
              {data.map((item, index) => (
                <tr key={item.id}>
                  <td>{index + 1}</td>
                  <td className="font-semibold">{item.name}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="empty-state">
            <Database size={48} className="empty-icon" />
            <p>No suppliers found.</p>
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content card" style={{ position: 'relative' }}>
            <button
              style={{ position: 'absolute', top: '1.25rem', right: '1.25rem', background: 'none', border: 'none', cursor: 'pointer', padding: '0.5rem', display: 'flex', zIndex: 10 }}
              onClick={() => setShowModal(false)}
              className="hover-scale"
            >
              <X size={24} color="var(--text-secondary)" />
            </button>
            <div className="flex items-center" style={{ marginBottom: '1.5rem' }}>
              <h2 className="font-semibold" style={{ fontSize: '1.25rem', color: 'var(--text-primary)' }}>Add New Supplier</h2>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Name</label>
                <input className="form-control" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input type="email" className="form-control" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">Mobile Number</label>
                <input className="form-control" value={formData.mobileNo} onChange={e => setFormData({ ...formData, mobileNo: e.target.value })} required />
              </div>

              {msg && (
                <div className={`response-message ${msg.type}`} style={{ marginTop: '0', marginBottom: '1rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600 }}>
                    {msg.type === 'success' ? <CheckCircle2 size={18} color="var(--primary)" /> : <AlertCircle size={18} color="var(--danger)" />}
                    {msg.text}
                  </div>
                </div>
              )}

              <button type="submit" className="submit-btn" disabled={loading}>
                {loading ? <div className="loader"></div> : 'Save Supplier'}
              </button>
            </form>
          </div>
        </div>
      )}

      {successDialog && (
        <div className="modal-overlay" style={{ zIndex: 110 }}>
          <div className="modal-content card" style={{ maxWidth: '400px', textAlign: 'center', padding: '2rem' }}>
            <div className="flex justify-center" style={{ marginBottom: '1.5rem' }}>
              <div style={{ backgroundColor: 'rgba(0, 90, 156, 0.1)', padding: '1rem', borderRadius: '50%' }}>
                <CheckCircle2 size={48} color="var(--primary)" />
              </div>
            </div>
            <h2 className="font-semibold" style={{ fontSize: '1.5rem', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>Success!</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>Supplier added successfully to your network.</p>
            <button
              className="submit-btn"
              onClick={() => setSuccessDialog(false)}
              style={{ margin: 0 }}
            >
              OK, Got it
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function KeyListView({ suppliers, products }) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState('');
  const [selectedSupplierId, setSelectedSupplierId] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    const fetchKeys = async () => {
      if (!selectedProductId || !selectedSupplierId) {
        setData([]);
        return;
      }
      
      setLoading(true);
      try {
        const res = await axios.get(`${API_BASE}/v1/product-supplier-item/detail/${selectedProductId}/${selectedSupplierId}`);
        const resData = res.data?.data;
        setData(Array.isArray(resData) ? resData : (resData ? [resData] : []));
        setCurrentPage(1); // Reset page on new data
      } catch (err) {
        console.error("Failed to fetch keys", err);
        setData([]);
      } finally {
        setLoading(false);
      }
    };
    fetchKeys();
  }, [selectedProductId, selectedSupplierId]);

  const totalPages = Math.ceil(data.length / itemsPerPage);
  const currentItems = data.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  return (
    <div className="view-container">
      <div className="dashboard-header">
        <h1 className="dashboard-title flex items-center justify-center gap-3">
          <Key size={36} color="var(--primary)" /> Product Keys
        </h1>
        <p className="dashboard-subtitle">Query detailed key records by product and supplier</p>
      </div>

      <div className="card max-w-card mx-auto" style={{ marginBottom: '1.5rem', padding: '1.5rem', position: 'relative', zIndex: 10 }}>
        <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'flex-start' }}>
          <div style={{ flex: 1 }}>
            <CustomSelect 
              label="Select Product"
              icon={Package}
              name="selectedProductId"
              value={selectedProductId}
              placeholder="-- Choose Product --"
              options={products.map(p => ({ id: p.id, name: p.name }))}
              onChange={(e) => setSelectedProductId(e.target.value)}
            />
          </div>
          <div style={{ flex: 1 }}>
            <CustomSelect 
              label="Select Supplier"
              icon={Users}
              name="selectedSupplierId"
              value={selectedSupplierId}
              placeholder="-- Choose Supplier --"
              options={suppliers.map(s => ({ id: s.id, name: s.name }))}
              onChange={(e) => setSelectedSupplierId(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="card max-w-card mx-auto" style={{ position: 'relative', zIndex: 1 }}>
        {loading ? (
          <div className="flex justify-center p-8"><div className="loader" style={{ width: '40px', height: '40px' }}></div></div>
        ) : (!selectedProductId || !selectedSupplierId) ? (
          <div className="empty-state">
            <Search size={48} className="empty-icon" />
            <p>Please select both Product and Supplier to view keys.</p>
          </div>
        ) : data.length > 0 ? (
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Sr No.</th>
                  <th>Supplier Name</th>
                  <th>Product Name</th>
                  <th>Source</th>
                  <th>Key</th>
                  <th>Created Date</th>
                </tr>
              </thead>
              <tbody>
                {currentItems.map((item, index) => (
                  <tr key={index}>
                    <td>{(currentPage - 1) * itemsPerPage + index + 1}</td>
                    <td className="font-semibold">{item.supplierName}</td>
                    <td>{item.productName}</td>
                    <td>
                       <span style={{ fontSize: '0.75rem', padding: '2px 8px', backgroundColor: 'rgba(0,0,0,0.05)', borderRadius: '4px', fontWeight: 600 }}>
                          {item.source}
                       </span>
                    </td>
                    <td className="font-semibold" style={{ color: 'var(--primary)' }}>{item.key}</td>
                    <td style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                      {item.createdDate ? new Date(item.createdDate).toLocaleString() : 'N/A'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div style={{ 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'space-between', 
                padding: '1.25rem 2rem', 
                borderTop: '1px solid var(--border)',
                backgroundColor: 'rgba(0,0,0,0.01)'
              }}>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
                  Showing <span style={{ fontWeight: 700 }}>{(currentPage - 1) * itemsPerPage + 1}</span> to <span style={{ fontWeight: 700 }}>{Math.min(currentPage * itemsPerPage, data.length)}</span> of <span style={{ fontWeight: 700 }}>{data.length}</span> results
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button 
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="hover-scale"
                    style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '4px',
                      padding: '6px 12px', 
                      borderRadius: '8px', 
                      border: '1px solid var(--border)',
                      backgroundColor: currentPage === 1 ? 'transparent' : 'white',
                      cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                      fontSize: '0.85rem',
                      fontWeight: 600,
                      color: currentPage === 1 ? 'var(--text-muted)' : 'var(--primary)',
                      opacity: currentPage === 1 ? 0.5 : 1
                    }}
                  >
                    <ArrowLeft size={16} /> Backword
                  </button>
                  <button 
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="hover-scale"
                    style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '4px',
                      padding: '6px 12px', 
                      borderRadius: '8px', 
                      border: '1px solid var(--border)',
                      backgroundColor: currentPage === totalPages ? 'transparent' : 'white',
                      cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                      fontSize: '0.85rem',
                      fontWeight: 600,
                      color: currentPage === totalPages ? 'var(--text-muted)' : 'var(--primary)',
                      opacity: currentPage === totalPages ? 0.5 : 1
                    }}
                  >
                    Forword <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="empty-state">
            <Database size={48} className="empty-icon" />
            <p>No records found for this selection.</p>
          </div>
        )}
      </div>
    </div>
  );
}

function App() {
  const [suppliers, setSuppliers] = useState([]);
  const [products, setProducts] = useState([]);
  const [activeTab, setActiveTab] = useState('deshboard'); // 'deshboard', 'product', 'supplier', 'key'

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [suppRes, prodRes] = await Promise.allSettled([
          axios.get(`${API_BASE}/suppliers`),
          axios.get(`${API_BASE}/products`)
        ]);
        if (suppRes.status === 'fulfilled' && suppRes.value.data?.data) {
          setSuppliers(suppRes.value.data.data);
        }
        if (prodRes.status === 'fulfilled' && prodRes.value.data?.data) {
          setProducts(prodRes.value.data.data);
        }
      } catch (err) {
        console.error("Failed to load data", err);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="app-container">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-brand">
          <LayoutTemplate size={28} className="brand-icon" />
        </div>

        <nav className="sidebar-nav">
          <button
            className={`nav-item ${activeTab === 'deshboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('deshboard')}
          >
            <LayoutDashboard size={20} />
            <span>Deshboard</span>
          </button>

          <button
            className={`nav-item ${activeTab === 'product' ? 'active' : ''}`}
            onClick={() => setActiveTab('product')}
          >
            <Package size={20} />
            <span>Product</span>
          </button>

          <button
            className={`nav-item ${activeTab === 'supplier' ? 'active' : ''}`}
            onClick={() => setActiveTab('supplier')}
          >
            <Truck size={20} />
            <span>Supplier</span>
          </button>

          <button
            className={`nav-item ${activeTab === 'key' ? 'active' : ''}`}
            onClick={() => setActiveTab('key')}
          >
            <Key size={20} />
            <span>Key</span>
          </button>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        {activeTab === 'deshboard' && <ProductView suppliers={suppliers} products={products} />}
        {activeTab === 'product' && <ProductListView data={products} setProducts={setProducts} suppliers={suppliers} />}
        {activeTab === 'supplier' && <SupplierView data={suppliers} setSuppliers={setSuppliers} />}
        {activeTab === 'key' && <KeyListView suppliers={suppliers} products={products} />}
      </main>
    </div>
  );
}

export default App;
