// src/pages/BookTable.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { reservationService } from '../services/reservationService';
import { Calendar, Clock, Users, MessageSquare, CheckCircle, ShieldCheck } from 'lucide-react';

const BookTable = () => {
  const navigate = useNavigate();

  // Form states
  const [customerName, setCustomerName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [guests, setGuests] = useState('2');
  const [specialRequest, setSpecialRequest] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successData, setSuccessData] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validations
    if (!customerName.trim()) return setError('Please enter your name.');
    if (!mobileNumber.trim() || mobileNumber.length < 10) {
      return setError('Please enter a valid 10-digit mobile number.');
    }
    if (!date) return setError('Please choose a date.');
    if (!time) return setError('Please choose a time slot.');

    setLoading(true);

    const resData = {
      customerName,
      mobileNumber,
      date,
      time,
      guests: parseInt(guests),
      specialRequest
    };

    const newRes = await reservationService.create(resData);

    if (newRes) {
      setSuccessData(newRes);
    } else {
      setError('Could not process reservation. Please try again.');
    }
    setLoading(false);
  };

  return (
    <div className="container section-padding" style={styles.pageContainer}>
      <div className="section-header">
        <h1 className="section-title">Table Reservation</h1>
        <p className="section-subtitle">Book a table in advance for family meals, birthdays, or celebrations in Kandukur.</p>
      </div>

      {error && <div style={styles.errorBox}>{error}</div>}

      {successData ? (
        /* Success Screen */
        <div style={styles.successCard}>
          <div style={styles.successHeader}>
            <CheckCircle size={48} style={styles.successIcon} />
            <h2 style={styles.successTitle}>Reservation Request Received!</h2>
            <p style={styles.successSubtitle}>
              Your table booking request has been submitted successfully.
            </p>
          </div>

          <div style={styles.divider}></div>

          <div style={styles.receiptDetails}>
            <div style={styles.receiptRow}>
              <span>Reservation ID:</span>
              <strong>#{successData.id}</strong>
            </div>
            <div style={styles.receiptRow}>
              <span>Customer Name:</span>
              <span>{successData.customerName}</span>
            </div>
            <div style={styles.receiptRow}>
              <span>Mobile Number:</span>
              <span>{successData.mobileNumber}</span>
            </div>
            <div style={styles.receiptRow}>
              <span>Date & Time:</span>
              <span>{successData.date} @ {successData.time}</span>
            </div>
            <div style={styles.receiptRow}>
              <span>Number of Guests:</span>
              <span>{successData.guests} Guests</span>
            </div>
            {successData.specialRequest && (
              <div style={styles.receiptRow}>
                <span>Special Request:</span>
                <span>{successData.specialRequest}</span>
              </div>
            )}
            <div style={styles.receiptRow}>
              <span>Booking Status:</span>
              <span className="badge badge-warning" style={{ textTransform: 'capitalize' }}>
                {successData.status}
              </span>
            </div>
          </div>

          <div style={styles.divider}></div>

          <div style={styles.alertNote}>
            <ShieldCheck size={18} style={{ color: '#664d03', flexShrink: 0 }} />
            <span>An admin will review and confirm your table booking shortly. You can track this in the Admin Panel.</span>
          </div>

          <div style={styles.successActions}>
            <button onClick={() => setSuccessData(null)} className="btn btn-outline" style={{ flex: 1 }}>
              Book Another Table
            </button>
            <button onClick={() => navigate('/')} className="btn btn-primary" style={{ flex: 1 }}>
              Back to Home
            </button>
          </div>
        </div>
      ) : (
        /* Booking Form */
        <div style={styles.formCard}>
          <form onSubmit={handleSubmit}>
            <div style={styles.formGrid}>
              {/* Left Column (Customer Details) */}
              <div style={styles.formCol}>
                <h3 style={styles.formSectionHeading}>1. Contact Details</h3>
                
                <div className="form-group">
                  <label className="form-label" htmlFor="resName">Full Name *</label>
                  <input
                    id="resName"
                    type="text"
                    className="form-input"
                    placeholder="Enter your name"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="resMob">Mobile Number *</label>
                  <input
                    id="resMob"
                    type="tel"
                    className="form-input"
                    placeholder="10-digit mobile number"
                    value={mobileNumber}
                    onChange={(e) => setMobileNumber(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="resReq">Special Request (Optional)</label>
                  <textarea
                    id="resReq"
                    className="form-input"
                    rows="3"
                    placeholder="E.g., high chair for kids, candle light, window seat"
                    value={specialRequest}
                    onChange={(e) => setSpecialRequest(e.target.value)}
                  ></textarea>
                </div>
              </div>

              {/* Right Column (Booking details) */}
              <div style={styles.formCol}>
                <h3 style={styles.formSectionHeading}>2. Table Details</h3>
                
                <div className="form-group">
                  <label className="form-label" htmlFor="resDate">Choose Date *</label>
                  <div style={styles.inputWrapper}>
                    <Calendar size={16} style={styles.inputIcon} />
                    <input
                      id="resDate"
                      type="date"
                      className="form-input"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      required
                      style={{ paddingLeft: '40px' }}
                      min={new Date().toISOString().split('T')[0]} // Block past dates
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="resTime">Choose Time Slot *</label>
                  <div style={styles.inputWrapper}>
                    <Clock size={16} style={styles.inputIcon} />
                    <select
                      id="resTime"
                      className="form-select"
                      value={time}
                      onChange={(e) => setTime(e.target.value)}
                      required
                      style={{ paddingLeft: '40px' }}
                    >
                      <option value="">-- Select Time Slot --</option>
                      <option value="11:30">11:30 AM (Lunch)</option>
                      <option value="12:00">12:00 PM (Lunch)</option>
                      <option value="12:30">12:30 PM (Lunch)</option>
                      <option value="13:00">01:00 PM (Lunch)</option>
                      <option value="13:30">01:30 PM (Lunch)</option>
                      <option value="19:00">07:00 PM (Dinner)</option>
                      <option value="19:30">07:30 PM (Dinner)</option>
                      <option value="20:00">08:00 PM (Dinner)</option>
                      <option value="20:30">08:30 PM (Dinner)</option>
                      <option value="21:00">09:00 PM (Dinner)</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="resGuests">Number of Guests *</label>
                  <div style={styles.inputWrapper}>
                    <Users size={16} style={styles.inputIcon} />
                    <select
                      id="resGuests"
                      className="form-select"
                      value={guests}
                      onChange={(e) => setGuests(e.target.value)}
                      required
                      style={{ paddingLeft: '40px' }}
                    >
                      <option value="1">1 Guest</option>
                      <option value="2">2 Guests</option>
                      <option value="3">3 Guests</option>
                      <option value="4">4 Guests</option>
                      <option value="5">5 Guests</option>
                      <option value="6">6 Guests</option>
                      <option value="8">8 Guests (Large Group)</option>
                      <option value="10">10+ Guests (Family Event)</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary"
              style={styles.submitBtn}
            >
              {loading ? 'Submitting Reservation...' : 'Confirm Table Booking Request'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

const styles = {
  pageContainer: {
    minHeight: '80vh',
  },
  errorBox: {
    backgroundColor: '#f8d7da',
    color: '#842029',
    padding: '12px 16px',
    borderRadius: '8px',
    marginBottom: '24px',
    border: '1px solid #f5c2c7',
    fontWeight: '600',
    fontSize: '14px',
    maxWidth: '800px',
    margin: '0 auto 24px auto',
  },
  formCard: {
    backgroundColor: '#ffffff',
    padding: '32px',
    borderRadius: '12px',
    boxShadow: '0 2px 12px rgba(62,39,35,0.06)',
    border: '1px solid #e8dfd5',
    maxWidth: '800px',
    margin: '0 auto',
  },
  formGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '32px',
  },
  formCol: {},
  formSectionHeading: {
    fontFamily: '"Playfair Display", serif',
    fontSize: '18px',
    fontWeight: '700',
    borderBottom: '1px solid #e8dfd5',
    paddingBottom: '8px',
    marginBottom: '20px',
    color: '#2e1e1c',
  },
  inputWrapper: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
  },
  inputIcon: {
    position: 'absolute',
    left: '12px',
    color: '#a89c9a',
  },
  submitBtn: {
    width: '100%',
    padding: '14px',
    fontSize: '16px',
    marginTop: '32px',
  },
  successCard: {
    backgroundColor: '#ffffff',
    padding: '40px 32px',
    borderRadius: '12px',
    boxShadow: '0 4px 20px rgba(62,39,35,0.1)',
    border: '1px solid #e8dfd5',
    maxWidth: '560px',
    margin: '0 auto',
  },
  successHeader: {
    textAlign: 'center',
    marginBottom: '24px',
  },
  successIcon: {
    color: '#2d6a4f',
    marginBottom: '16px',
  },
  successTitle: {
    fontSize: '24px',
    fontWeight: '800',
    color: '#2e1e1c',
    fontFamily: '"Playfair Display", serif',
    marginBottom: '8px',
  },
  successSubtitle: {
    color: '#6e5e5c',
    fontSize: '14px',
  },
  divider: {
    height: '1px',
    backgroundColor: '#e8dfd5',
    margin: '20px 0',
  },
  receiptDetails: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  receiptRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '14px',
    color: '#2e1e1c',
  },
  alertNote: {
    display: 'flex',
    gap: '10px',
    backgroundColor: '#fff3cd',
    color: '#664d03',
    padding: '12px',
    borderRadius: '8px',
    fontSize: '13px',
    lineHeight: '1.4',
    border: '1px solid rgba(255, 243, 205, 0.5)',
    marginBottom: '24px',
  },
  successActions: {
    display: 'flex',
    gap: '16px',
  }
};

// Add responsive stylesheet adjustments for booking layout
const bookStyles = document.createElement("style");
bookStyles.innerText = `
  @media (max-width: 768px) {
    div[style*="formGrid"] {
      grid-template-columns: 1fr !important;
      gap: 16px !important;
    }
    div[style*="formCard"] {
      padding: 20px !important;
    }
    div[style*="successActions"] {
      flex-direction: column !important;
    }
  }
`;
document.head.appendChild(bookStyles);

export default BookTable;
