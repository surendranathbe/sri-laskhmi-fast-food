// src/pages/BookTable.jsx
import React, { useState, useEffect } from 'react';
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

  // Table assignment states
  const [allBookings, setAllBookings] = useState([]);
  const [selectedTable, setSelectedTable] = useState(null);

  // Define the 10 tables of the hotel with their capacities
  const hotelTables = [
    { number: '01', capacity: 2 },
    { number: '02', capacity: 2 },
    { number: '03', capacity: 4 },
    { number: '04', capacity: 4 },
    { number: '05', capacity: 4 },
    { number: '06', capacity: 6 },
    { number: '07', capacity: 6 },
    { number: '08', capacity: 8 },
    { number: '09', capacity: 8 },
    { number: '10', capacity: 10 }
  ];

  // Poll database table occupancy every 3 seconds to keep status real-time
  useEffect(() => {
    const fetchOccupancy = async () => {
      try {
        const data = await reservationService.getAll();
        setAllBookings(data || []);
      } catch (err) {
        console.warn('Error fetching table occupancy:', err);
      }
    };
    fetchOccupancy();
    const interval = setInterval(fetchOccupancy, 3000);
    return () => clearInterval(interval);
  }, []);

  // Reset selected table if date or time changes
  useEffect(() => {
    setSelectedTable(null);
  }, [date, time, guests]);

  // Real-time polling to update success screen status dynamically
  useEffect(() => {
    if (!successData || successData.status !== 'Pending') return;

    const interval = setInterval(async () => {
      try {
        const allBookings = await reservationService.getAll();
        const currentBooking = allBookings.find(r => String(r.id) === String(successData.id));
        if (currentBooking && currentBooking.status !== 'Pending') {
          setSuccessData(currentBooking);
          clearInterval(interval);
        }
      } catch (err) {
        console.error(err);
      }
    }, 1500);

    return () => clearInterval(interval);
  }, [successData]);

  const formatTimeSlot = (timeValue) => {
    const slots = {
      "11:30": "11:30 AM (Lunch)",
      "12:00": "12:00 PM (Lunch)",
      "12:30": "12:30 PM (Lunch)",
      "13:00": "01:00 PM (Lunch)",
      "13:30": "01:30 PM (Lunch)",
      "19:00": "07:00 PM (Dinner)",
      "19:30": "07:30 PM (Dinner)",
      "20:00": "08:00 PM (Dinner)",
      "20:30": "08:30 PM (Dinner)",
      "21:00": "09:00 PM (Dinner)"
    };
    return slots[timeValue] || timeValue;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const triggerError = (msg) => {
      setError(msg);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // Validations
    if (!customerName.trim()) return triggerError('Please enter your name.');
    if (!mobileNumber.trim() || mobileNumber.length < 10) {
      return triggerError('Please enter a valid 10-digit mobile number.');
    }
    if (!date) return triggerError('Please choose a date.');
    if (!time) return triggerError('Please choose a time slot.');
    if (!selectedTable) {
      return triggerError('Please click and select an available table from the visual grid.');
    }

    setLoading(true);

    try {
      // Fetch latest bookings list to double check availability before saving
      const freshBookings = await reservationService.getAll();
      const isOccupied = freshBookings.some(
        b => String(b.tableNumber) === String(selectedTable) && 
             b.date === date && 
             b.time === time && 
             b.status !== 'Cancelled' && 
             b.status !== 'Completed'
      );

      if (isOccupied) {
        setLoading(false);
        setSelectedTable(null);
        return triggerError('Sorry, this table was just booked by another customer. Please select another available table.');
      }

      const resData = {
        customerName,
        mobileNumber,
        date,
        time,
        guests: parseInt(guests),
        specialRequest,
        tableNumber: selectedTable
      };

      const newRes = await reservationService.create(resData);

      if (newRes) {
        setSuccessData(newRes);
        localStorage.setItem('sli_last_booking_id', newRes.id);
        localStorage.setItem(`sli_booking_alert_shown_${newRes.id}`, 'false');
      } else {
        setError('Could not process reservation. Please try again.');
      }
    } catch (err) {
      console.error(err);
      setError('An error occurred during booking. Please try again.');
    } finally {
      setLoading(false);
    }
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
            {successData.tableNumber && (
              <div style={styles.receiptRow}>
                <span>Assigned Table:</span>
                <span style={{ fontWeight: '700', color: '#2d6a4f' }}>Table {successData.tableNumber}</span>
              </div>
            )}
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
              <span>{successData.date} @ {formatTimeSlot(successData.time)}</span>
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

              {/* Table Selection Visualizer Block */}
              {date && time && (
                <div style={{ marginTop: '24px', gridColumn: 'span 2' }}>
                  <h3 style={{ ...styles.formSectionHeading, marginBottom: '6px', color: '#9e2a2b' }}>
                    3. Choose an Available Table
                  </h3>
                  <p style={{ fontSize: '13.5px', color: '#6e5e5c', marginBottom: '14px', textAlign: 'left' }}>
                    Select one of the green available tables that fits your guest size. Selected: {selectedTable ? <strong>Table {selectedTable}</strong> : 'None'}
                  </p>

                  {/* Status Legend */}
                  <div style={{ display: 'flex', gap: '16px', marginBottom: '16px', fontSize: '12px', flexWrap: 'wrap', justifyContent: 'flex-start' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <div style={{ width: '12px', height: '12px', borderRadius: '3px', backgroundColor: '#d1e7dd', border: '1px solid #0f5132' }}></div>
                      <span>Available</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <div style={{ width: '12px', height: '12px', borderRadius: '3px', backgroundColor: '#fff3cd', border: '1px solid #664d03' }}></div>
                      <span>Booked (Pending)</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <div style={{ width: '12px', height: '12px', borderRadius: '3px', backgroundColor: '#f8d7da', border: '1px solid #842029' }}></div>
                      <span>Occupied (Confirmed)</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <div style={{ width: '12px', height: '12px', borderRadius: '3px', backgroundColor: '#e2e3e5', border: '1px solid #6e5e5c' }}></div>
                      <span>Too Small</span>
                    </div>
                  </div>

                  <div style={styles.tableGrid}>
                    {hotelTables.map(t => {
                      const guestCount = parseInt(guests) || 2;
                      const isTooSmall = t.capacity < guestCount;
                      
                      // Check occupancy status
                      const match = allBookings.find(
                        b => String(b.tableNumber) === String(t.number) && 
                             b.date === date && 
                             b.time === time && 
                             b.status !== 'Cancelled' && 
                             b.status !== 'Completed'
                      );

                      let status = 'Available';
                      let bgColor = '#d1e7dd';
                      let borderColor = '#0f5132';
                      let textColor = '#0f5132';
                      let isSelectable = !isTooSmall;

                      if (match) {
                        isSelectable = false;
                        if (match.status === 'Confirmed') {
                          status = 'Occupied';
                          bgColor = '#f8d7da';
                          borderColor = '#842029';
                          textColor = '#842029';
                        } else {
                          status = 'Booked';
                          bgColor = '#fff3cd';
                          borderColor = '#664d03';
                          textColor = '#664d03';
                        }
                      } else if (isTooSmall) {
                        status = 'Too Small';
                        bgColor = '#e2e3e5';
                        borderColor = '#6e5e5c';
                        textColor = '#6e5e5c';
                      }

                      const isSelected = selectedTable === t.number;
                      if (isSelected) {
                        bgColor = '#2d6a4f';
                        borderColor = '#1b4332';
                        textColor = '#ffffff';
                      }

                      return (
                        <div
                          key={t.number}
                          onClick={() => {
                            if (isSelectable) {
                              setSelectedTable(t.number);
                            }
                          }}
                          style={{
                            ...styles.tableCard,
                            backgroundColor: bgColor,
                            borderColor: isSelected ? '#1b4332' : borderColor,
                            borderWidth: isSelected ? '3px' : '2px',
                            color: textColor,
                            cursor: isSelectable ? 'pointer' : 'not-allowed',
                            opacity: isSelectable ? 1 : 0.65,
                            transform: isSelected ? 'scale(1.05)' : 'scale(1)',
                            boxShadow: isSelected ? '0 4px 12px rgba(45, 106, 79, 0.3)' : 'none',
                          }}
                          className={`table-select-card ${isSelected ? 'selected' : ''}`}
                        >
                          <span style={styles.tableNumberText}>T{t.number}</span>
                          <span style={styles.tableCapacityText}>Fits {t.capacity}</span>
                          <span style={{ fontSize: '9px', fontWeight: 'bold', textTransform: 'uppercase', marginTop: '2px' }}>
                            {status}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={loading || !selectedTable}
              className="btn btn-primary"
              style={{
                ...styles.submitBtn,
                backgroundColor: !selectedTable ? '#a89c9a' : '#9e2a2b',
                cursor: !selectedTable ? 'not-allowed' : 'pointer',
              }}
            >
              {loading 
                ? 'Submitting Reservation...' 
                : !selectedTable 
                  ? 'Please Select an Available Table Above' 
                  : 'Confirm Table Booking Request'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

const styles = {
  pageContainer: {
    maxWidth: '900px',
    margin: '0 auto',
  },
  formCard: {
    backgroundColor: '#ffffff',
    padding: '36px',
    borderRadius: '12px',
    boxShadow: '0 4px 20px rgba(62,39,35,0.06)',
    border: '1px solid #e8dfd5',
  },
  formGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '36px',
  },
  formCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
    textAlign: 'left',
  },
  formSectionHeading: {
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
    textAlign: 'left',
  },
  successActions: {
    display: 'flex',
    gap: '16px',
  },
  tableGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(105px, 1fr))',
    gap: '14px',
    marginTop: '16px',
    marginBottom: '24px',
  },
  tableCard: {
    padding: '16px 12px',
    borderRadius: '8px',
    border: '2px solid #e8dfd5',
    textAlign: 'center',
    cursor: 'pointer',
    transition: 'all 0.25s ease',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '4px',
  },
  tableNumberText: {
    fontSize: '18px',
    fontWeight: '800',
    fontFamily: '"Outfit", sans-serif',
  },
  tableCapacityText: {
    fontSize: '11px',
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
