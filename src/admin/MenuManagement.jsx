// src/admin/MenuManagement.jsx
import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { menuService } from '../services/menuService';
import { AdminLayout } from './AdminDashboard';
import Loading from '../components/Loading';
import EmptyState from '../components/EmptyState';
import { Plus, Edit, Trash2, CheckCircle2, XCircle } from 'lucide-react';

const MenuManagement = () => {
  const { user } = useAuth();
  
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form States (for Add/Edit Modal)
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null); // null if adding
  
  // Fields
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('Breakfast');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('');
  const [veg, setVeg] = useState(true);
  const [spicy, setSpicy] = useState(false);
  const [availability, setAvailability] = useState(true);

  // Guard routing
  if (!user || user.role !== 'admin') {
    return <Navigate to="/admin" replace />;
  }

  const fetchMenu = async () => {
    setLoading(true);
    const data = await menuService.getAll();
    setMenuItems(data || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchMenu();
  }, []);

  const openAddModal = () => {
    setEditingItem(null);
    setName('');
    setPrice('');
    setCategory('Breakfast');
    setDescription('');
    setImage('https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=600&auto=format&fit=crop&q=80');
    setVeg(true);
    setSpicy(false);
    setAvailability(true);
    setIsModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setName(item.name);
    setPrice(item.price.toString());
    setCategory(item.category);
    setDescription(item.description);
    setImage(item.image);
    setVeg(item.veg);
    setSpicy(item.spicy);
    setAvailability(item.availability);
    setIsModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const itemData = {
      name,
      price: parseInt(price),
      category,
      description,
      image,
      veg,
      spicy,
      availability
    };

    if (editingItem) {
      // Update
      const res = await menuService.update(editingItem.id, itemData);
      if (res) {
        setMenuItems(prev => prev.map(item => item.id === editingItem.id ? res : item));
      }
    } else {
      // Create
      const res = await menuService.create(itemData);
      if (res) {
        setMenuItems(prev => [...prev, res]);
      }
    }
    setIsModalOpen(false);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this menu item?')) {
      const success = await menuService.delete(id);
      if (success) {
        setMenuItems(prev => prev.filter(item => item.id !== id));
      }
    }
  };

  const handleToggleAvailability = async (id, currentVal) => {
    const res = await menuService.update(id, { availability: !currentVal });
    if (res) {
      setMenuItems(prev => prev.map(item => item.id === id ? { ...item, availability: !currentVal } : item));
    }
  };

  return (
    <AdminLayout>
      <div style={styles.container}>
        <div style={styles.header}>
          <div>
            <h2 style={styles.title}>Menu Management</h2>
            <p style={styles.subtitle}>Edit items, adjust pricing, manage categories and availability.</p>
          </div>
          
          <button onClick={openAddModal} className="btn btn-primary" style={styles.addBtn}>
            <Plus size={16} /> Add Food Item
          </button>
        </div>

        {loading ? (
          <Loading />
        ) : menuItems.length > 0 ? (
          <div style={styles.tableWrapper} className="responsive-table">
            <table style={styles.table}>
              <thead>
                <tr style={styles.theadRow}>
                  <th style={styles.th}>Image</th>
                  <th style={styles.th}>Name</th>
                  <th style={styles.th}>Category</th>
                  <th style={styles.th}>Price</th>
                  <th style={styles.th}>Type</th>
                  <th style={styles.th}>Availability</th>
                  <th style={styles.th}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {menuItems.map((item) => (
                  <tr key={item.id} style={styles.tbodyRow}>
                    <td style={styles.td}>
                      <img src={item.image} alt={item.name} style={styles.foodImg} />
                    </td>
                    <td style={{ ...styles.td, fontWeight: '700' }}>
                      {item.name}
                      <div style={{ fontSize: '11px', fontWeight: '400', color: '#6e5e5c', display: '-webkit-box', WebkitLineClamp: '1', WebkitBoxOrient: 'vertical', overflow: 'hidden', maxWidth: '280px' }}>
                        {item.description}
                      </div>
                    </td>
                    <td style={styles.td}>{item.category}</td>
                    <td style={{ ...styles.td, fontWeight: '700', color: '#9e2a2b' }}>₹{item.price}</td>
                    <td style={styles.td}>
                      {item.veg ? (
                        <span className="badge badge-veg" style={{ fontSize: '10px' }}>Veg</span>
                      ) : (
                        <span className="badge badge-nonveg" style={{ fontSize: '10px' }}>Non-Veg</span>
                      )}
                    </td>
                    <td style={styles.td}>
                      <button 
                        onClick={() => handleToggleAvailability(item.id, item.availability)}
                        style={styles.toggleBtn}
                        title="Click to toggle availability"
                      >
                        {item.availability ? (
                          <span style={styles.statusInStock}><CheckCircle2 size={16} /> In Stock</span>
                        ) : (
                          <span style={styles.statusOutStock}><XCircle size={16} /> Out of Stock</span>
                        )}
                      </button>
                    </td>
                    <td style={styles.td}>
                      <div style={styles.actions}>
                        <button 
                          onClick={() => openEditModal(item)}
                          className="btn btn-outline" 
                          style={styles.actionBtn}
                          title="Edit Item"
                        >
                          <Edit size={13} />
                        </button>
                        <button 
                          onClick={() => handleDelete(item.id)}
                          className="btn" 
                          style={styles.deleteBtn}
                          title="Delete Item"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            title="Menu is empty"
            message="No food items in the database. Add new items to get started."
            icon={Plus}
          />
        )}

        {/* Add/Edit Modal */}
        {isModalOpen && (
          <div style={styles.modalOverlay} onClick={() => setIsModalOpen(false)}>
            <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
              <h3 style={styles.modalTitle}>{editingItem ? 'Edit Food Item' : 'Add New Food Item'}</h3>
              <button style={styles.modalClose} onClick={() => setIsModalOpen(false)}>&times;</button>
              <div style={styles.divider}></div>

              <form onSubmit={handleSave} style={styles.modalForm}>
                <div style={styles.formGrid}>
                  <div className="form-group">
                    <label className="form-label" htmlFor="foodName">Item Name *</label>
                    <input
                      id="foodName"
                      type="text"
                      className="form-input"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="foodPrice">Price (₹) *</label>
                    <input
                      id="foodPrice"
                      type="number"
                      className="form-input"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="foodCat">Category *</label>
                    <select
                      id="foodCat"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="form-select"
                    >
                      <option value="Breakfast">Breakfast</option>
                      <option value="Lunch">Lunch</option>
                      <option value="Fast Food">Fast Food</option>
                      <option value="Beverages">Beverages</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="foodImg">Image URL</label>
                    <input
                      id="foodImg"
                      type="url"
                      className="form-input"
                      value={image}
                      onChange={(e) => setImage(e.target.value)}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="foodDesc">Description *</label>
                  <textarea
                    id="foodDesc"
                    className="form-input"
                    rows="3"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    required
                  ></textarea>
                </div>

                <div style={styles.modalCheckboxes}>
                  <label style={styles.checkboxLabel}>
                    <input
                      type="checkbox"
                      checked={veg}
                      onChange={(e) => setVeg(e.target.checked)}
                      style={styles.checkbox}
                    />
                    <span>Vegetarian Item</span>
                  </label>

                  <label style={styles.checkboxLabel}>
                    <input
                      type="checkbox"
                      checked={spicy}
                      onChange={(e) => setSpicy(e.target.checked)}
                      style={styles.checkbox}
                    />
                    <span>Spicy Recipe</span>
                  </label>

                  <label style={styles.checkboxLabel}>
                    <input
                      type="checkbox"
                      checked={availability}
                      onChange={(e) => setAvailability(e.target.checked)}
                      style={styles.checkbox}
                    />
                    <span>Available / In Stock</span>
                  </label>
                </div>

                <div style={styles.modalActions}>
                  <button type="button" onClick={() => setIsModalOpen(false)} className="btn btn-outline" style={{ flex: 1 }}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                    Save Item
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

const styles = {
  container: {},
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '28px',
  },
  title: {
    fontFamily: '"Playfair Display", serif',
    fontSize: '26px',
    fontWeight: '700',
  },
  subtitle: {
    fontSize: '14px',
    color: '#6e5e5c',
  },
  addBtn: {
    padding: '10px 20px',
  },
  tableWrapper: {
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    border: '1px solid #e8dfd5',
    boxShadow: '0 2px 8px rgba(62,39,35,0.03)',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    textAlign: 'left',
  },
  theadRow: {
    borderBottom: '2px solid #e8dfd5',
    backgroundColor: '#FAF6F0',
  },
  th: {
    padding: '16px',
    fontSize: '13px',
    fontWeight: '700',
    color: '#6e5e5c',
    textTransform: 'uppercase',
  },
  tbodyRow: {
    borderBottom: '1px solid #e8dfd5',
  },
  td: {
    padding: '12px 16px',
    fontSize: '14px',
    verticalAlign: 'middle',
  },
  foodImg: {
    width: '50px',
    height: '50px',
    borderRadius: '6px',
    objectFit: 'cover',
    backgroundColor: '#e8dfd5',
  },
  toggleBtn: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    padding: 0,
  },
  statusInStock: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    color: '#2d6a4f',
    fontWeight: '600',
    fontSize: '13px',
  },
  statusOutStock: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    color: '#9e2a2b',
    fontWeight: '600',
    fontSize: '13px',
  },
  actions: {
    display: 'flex',
    gap: '8px',
  },
  actionBtn: {
    padding: '6px 10px',
    display: 'inline-flex',
  },
  deleteBtn: {
    padding: '6px 10px',
    display: 'inline-flex',
    backgroundColor: '#fbebeb',
    color: '#9e2a2b',
    border: '1px solid rgba(158, 42, 43, 0.2)',
    '&:hover': {
      backgroundColor: '#9e2a2b',
      color: '#ffffff',
    }
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(0,0,0,0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1100,
    padding: '16px',
  },
  modalContent: {
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    padding: '32px',
    maxWidth: '650px',
    width: '100%',
    position: 'relative',
    boxShadow: '0 8px 30px rgba(0,0,0,0.3)',
  },
  modalClose: {
    position: 'absolute',
    top: '20px',
    right: '24px',
    background: 'none',
    border: 'none',
    fontSize: '28px',
    cursor: 'pointer',
    color: '#a89c9a',
  },
  modalTitle: {
    fontFamily: '"Playfair Display", serif',
    fontSize: '22px',
    fontWeight: '700',
  },
  divider: {
    height: '1px',
    backgroundColor: '#e8dfd5',
    margin: '16px 0',
  },
  modalForm: {},
  formGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '16px',
  },
  modalCheckboxes: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    margin: '16px 0 24px 0',
  },
  checkboxLabel: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '14px',
    fontWeight: '600',
  },
  checkbox: {
    width: '16px',
    height: '16px',
    accentColor: '#9e2a2b',
  },
  modalActions: {
    display: 'flex',
    gap: '16px',
  }
};

export default MenuManagement;
