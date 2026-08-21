// src/components/QrScannerModal.jsx
import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Html5Qrcode } from 'html5-qrcode';
import { X, Camera, RefreshCw, AlertCircle, Info, Sparkles } from 'lucide-react';

const QrScannerModal = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const [errorMsg, setErrorMsg] = useState('');
  const [cameraPermission, setCameraPermission] = useState('prompt'); // prompt, granted, denied
  const [activeCameraId, setActiveCameraId] = useState(null);
  const [cameras, setCameras] = useState([]);
  const [isInitializing, setIsInitializing] = useState(true);
  const [useSimulatedScan, setUseSimulatedScan] = useState(false);

  const scannerRef = useRef(null);

  // Parse Table ID from decoded QR text
  const extractTableId = (scannedText) => {
    if (!scannedText) return null;
    
    // 1. If it's a URL (e.g. http://localhost:5173/table/04)
    try {
      const url = new URL(scannedText);
      const pathParts = url.pathname.split('/');
      const tableIndex = pathParts.indexOf('table');
      if (tableIndex !== -1 && pathParts[tableIndex + 1]) {
        return pathParts[tableIndex + 1];
      }
    } catch (e) {
      // Not a valid URL
    }

    // 2. Path match regex for '/table/XX'
    const match = scannedText.match(/\/table\/([a-zA-Z0-9_-]+)/);
    if (match && match[1]) {
      return match[1];
    }

    // 3. String match prefix (e.g. 'table_04')
    const matchTablePrefix = scannedText.match(/table_([a-zA-Z0-9_-]+)/i);
    if (matchTablePrefix && matchTablePrefix[1]) {
      return matchTablePrefix[1];
    }

    // 4. Raw alphanumeric value (e.g. '04')
    if (/^[a-zA-Z0-9_-]+$/.test(scannedText.trim())) {
      return scannedText.trim();
    }

    return null;
  };

  const handleScanSuccess = async (decodedText) => {
    const tableId = extractTableId(decodedText);
    if (tableId) {
      // Stop scanner camera stream
      await stopScanner();
      onClose();
      // Redirect to the corresponding Table Menu page
      navigate(`/table/${tableId}`);
    } else {
      setErrorMsg('Invalid QR Code. Please scan a table QR code.');
    }
  };

  const stopScanner = async () => {
    if (scannerRef.current && scannerRef.current.isScanning) {
      try {
        await scannerRef.current.stop();
      } catch (err) {
        console.warn('Error stopping scanner:', err);
      }
    }
  };

  const startScanner = async (cameraId) => {
    setIsInitializing(true);
    setErrorMsg('');
    await stopScanner();

    try {
      const html5QrCode = new Html5Qrcode('qr-reader-container');
      scannerRef.current = html5QrCode;

      const config = {
        fps: 10,
        qrbox: (width, height) => {
          const size = Math.min(width, height) * 0.7;
          return { width: size, height: size };
        }
      };

      // Use specific camera ID if available, otherwise default to back camera
      const cameraSelector = cameraId ? cameraId : { facingMode: 'environment' };

      await html5QrCode.start(
        cameraSelector,
        config,
        (decodedText) => {
          handleScanSuccess(decodedText);
        },
        (errorMessage) => {
          // Verbose error from frame analyzer, safe to ignore
        }
      );
      setCameraPermission('granted');
      setIsInitializing(false);
    } catch (err) {
      console.error('Failed to start scanner:', err);
      setErrorMsg('Could not access your camera. Make sure permissions are granted and camera is not in use by another app.');
      setCameraPermission('denied');
      setIsInitializing(false);
    }
  };

  // Get available video devices on mount
  useEffect(() => {
    if (!isOpen) return;

    const initScanner = async () => {
      try {
        // Request permissions first
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        // Close the stream immediately to avoid keeping camera on
        stream.getTracks().forEach(track => track.stop());

        // Get camera devices
        const devices = await Html5Qrcode.getCameras();
        if (devices && devices.length > 0) {
          setCameras(devices);
          // Auto select back camera or first camera
          const backCam = devices.find(d => d.label.toLowerCase().includes('back') || d.label.toLowerCase().includes('environment'));
          const selectedCam = backCam || devices[0];
          setActiveCameraId(selectedCam.id);
          startScanner(selectedCam.id);
        } else {
          setErrorMsg('No camera devices found.');
          setUseSimulatedScan(true);
          setIsInitializing(false);
        }
      } catch (err) {
        console.error('Error listing cameras:', err);
        setErrorMsg('Camera access was denied. Please grant permission or choose a table from the simulator below.');
        setCameraPermission('denied');
        setUseSimulatedScan(true);
        setIsInitializing(false);
      }
    };

    initScanner();

    return () => {
      stopScanner();
    };
  }, [isOpen]);

  const switchCamera = () => {
    if (cameras.length <= 1) return;
    const currentIndex = cameras.findIndex(c => c.id === activeCameraId);
    const nextIndex = (currentIndex + 1) % cameras.length;
    const nextCam = cameras[nextIndex];
    setActiveCameraId(nextCam.id);
    startScanner(nextCam.id);
  };

  const handleSimulatedScan = (tableNum) => {
    handleScanSuccess(`http://localhost:5173/table/${tableNum}`);
  };

  if (!isOpen) return null;

  return (
    <div style={styles.overlay}>
      <div style={styles.modalCard}>
        {/* Modal Header */}
        <div style={styles.header}>
          <div style={styles.titleWrapper}>
            <Camera size={20} style={{ color: '#d4af37' }} />
            <h3 style={styles.title}>Scan Table QR Code</h3>
          </div>
          <button onClick={onClose} style={styles.closeBtn} aria-label="Close Scanner">
            <X size={20} />
          </button>
        </div>

        {/* Modal Content */}
        <div style={styles.content}>
          {!useSimulatedScan ? (
            <div style={styles.scannerWrapper}>
              {/* Scanner Video Element */}
              <div id="qr-reader-container" style={styles.qrReader}></div>
              
              {/* Overlay Laser Line Animation */}
              {!isInitializing && !errorMsg && (
                <div style={styles.laserContainer}>
                  <div className="laser-beam" style={styles.laserLine}></div>
                  <div style={styles.scannerFrame}></div>
                </div>
              )}

              {isInitializing && (
                <div style={styles.loaderOverlay}>
                  <div style={styles.spinner}></div>
                  <span style={styles.loaderText}>Accessing camera feed...</span>
                </div>
              )}
            </div>
          ) : (
            <div style={styles.simulatorWrapper}>
              <div style={styles.simulatorIconBox}>
                <Sparkles size={24} style={{ color: '#d4af37' }} />
              </div>
              <h4 style={styles.simulatorTitle}>Dine-in Demo Simulator</h4>
              <p style={styles.simulatorText}>
                No camera available or permissions denied. Select a table below to simulate scanning a table QR code.
              </p>
              <div style={styles.simulatorGrid}>
                {['01', '02', '03', '04', '05', '06', '07', '08', '09', '10'].map((num) => (
                  <button
                    key={num}
                    onClick={() => handleSimulatedScan(num)}
                    style={styles.simulatorBtn}
                    className="simulator-table-btn"
                  >
                    Table {num}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Camera Info/Controls */}
          {!useSimulatedScan && !errorMsg && (
            <div style={styles.infoRow}>
              <Info size={14} style={{ color: '#faf6f0', flexShrink: 0, marginTop: '2px' }} />
              <p style={styles.infoText}>
                Point your phone camera at the QR code sticker placed on your dining table.
              </p>
            </div>
          )}

          {errorMsg && (
            <div style={styles.errorBox}>
              <AlertCircle size={18} style={{ color: '#f8d7da', flexShrink: 0 }} />
              <div style={styles.errorText}>{errorMsg}</div>
            </div>
          )}

          {/* Action Row */}
          <div style={styles.actionsRow}>
            {!useSimulatedScan && cameras.length > 1 && (
              <button onClick={switchCamera} style={styles.actionBtn}>
                <RefreshCw size={16} /> Switch Camera
              </button>
            )}
            
            <button
              onClick={() => {
                setUseSimulatedScan(!useSimulatedScan);
                if (useSimulatedScan) {
                  // Switch back to camera scanning
                  setTimeout(() => {
                    if (activeCameraId) startScanner(activeCameraId);
                  }, 100);
                } else {
                  stopScanner();
                }
              }}
              style={styles.actionBtnOutline}
            >
              {useSimulatedScan ? 'Use Camera Scanner' : 'Use Demo Simulator'}
            </button>
          </div>
        </div>
      </div>

      {/* Embedded style elements for the scan animation */}
      <style>{`
        @keyframes scan-laser {
          0% { top: 15%; }
          50% { top: 85%; }
          100% { top: 15%; }
        }
        .laser-beam {
          animation: scan-laser 2.5s infinite linear;
        }
        .simulator-table-btn {
          transition: all 0.2s ease;
        }
        .simulator-table-btn:hover {
          background-color: #d4af37 !important;
          color: #140f0e !important;
          border-color: #d4af37 !important;
          transform: translateY(-2px);
          box-shadow: 0 4px 8px rgba(212, 175, 55, 0.2);
        }
      `}</style>
    </div>
  );
};

const styles = {
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100vw',
    height: '100vh',
    backgroundColor: 'rgba(20, 15, 14, 0.85)',
    backdropFilter: 'blur(10px)',
    WebkitBackdropFilter: 'blur(10px)',
    zIndex: 3000,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '20px',
  },
  modalCard: {
    backgroundColor: '#1c1514',
    border: '2px solid #d4af37',
    borderRadius: '16px',
    boxShadow: '0 12px 40px rgba(0,0,0,0.5)',
    width: '100%',
    maxWidth: '480px',
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
  },
  header: {
    padding: '16px 20px',
    borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#140f0e',
  },
  titleWrapper: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  title: {
    color: '#ffffff',
    fontSize: '18px',
    fontWeight: '700',
    margin: 0,
    fontFamily: '"Playfair Display", serif',
  },
  closeBtn: {
    background: 'none',
    border: 'none',
    color: '#c4b8b6',
    cursor: 'pointer',
    padding: '4px',
    display: 'flex',
    alignItems: 'center',
    borderRadius: '50%',
    transition: 'all 0.2s',
  },
  content: {
    padding: '24px',
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  scannerWrapper: {
    position: 'relative',
    width: '100%',
    height: '280px',
    borderRadius: '12px',
    backgroundColor: '#000000',
    overflow: 'hidden',
    border: '1px solid rgba(255,255,255,0.08)',
  },
  qrReader: {
    width: '100%',
    height: '100%',
  },
  laserContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    pointerEvents: 'none',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  laserLine: {
    position: 'absolute',
    left: '15%',
    width: '70%',
    height: '3px',
    backgroundColor: '#ff3b30',
    boxShadow: '0 0 10px #ff3b30, 0 0 20px #ff3b30',
  },
  scannerFrame: {
    width: '65%',
    height: '65%',
    border: '2px dashed #d4af37',
    borderRadius: '8px',
    boxShadow: '0 0 0 1000px rgba(0,0,0,0.5)',
  },
  loaderOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(28, 21, 20, 0.9)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '12px',
  },
  spinner: {
    width: '40px',
    height: '40px',
    border: '4px solid rgba(212, 175, 55, 0.1)',
    borderTop: '4px solid #d4af37',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  },
  loaderText: {
    color: '#c4b8b6',
    fontSize: '13px',
  },
  infoRow: {
    display: 'flex',
    gap: '10px',
    backgroundColor: 'rgba(212, 175, 55, 0.08)',
    border: '1px solid rgba(212, 175, 55, 0.15)',
    padding: '10px 14px',
    borderRadius: '8px',
  },
  infoText: {
    color: '#dfd5d3',
    fontSize: '12.5px',
    lineHeight: '1.4',
    margin: 0,
  },
  errorBox: {
    display: 'flex',
    gap: '10px',
    backgroundColor: 'rgba(239, 83, 80, 0.1)',
    border: '1px solid rgba(239, 83, 80, 0.25)',
    padding: '12px 14px',
    borderRadius: '8px',
    alignItems: 'center',
  },
  errorText: {
    color: '#f8d7da',
    fontSize: '13px',
    lineHeight: '1.4',
    margin: 0,
  },
  actionsRow: {
    display: 'flex',
    gap: '12px',
    width: '100%',
    marginTop: '8px',
  },
  actionBtn: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    backgroundColor: '#9e2a2b',
    color: '#ffffff',
    border: 'none',
    padding: '10px 16px',
    borderRadius: '8px',
    fontSize: '13.5px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  actionBtnOutline: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    backgroundColor: 'transparent',
    border: '1.5px solid rgba(255, 255, 255, 0.15)',
    color: '#ffffff',
    padding: '10px 16px',
    borderRadius: '8px',
    fontSize: '13.5px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  simulatorWrapper: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
    padding: '10px 0',
  },
  simulatorIconBox: {
    width: '48px',
    height: '48px',
    borderRadius: '12px',
    backgroundColor: 'rgba(212, 175, 55, 0.12)',
    color: '#d4af37',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '14px',
  },
  simulatorTitle: {
    color: '#ffffff',
    fontSize: '16px',
    fontWeight: '700',
    marginBottom: '6px',
  },
  simulatorText: {
    color: '#a89c9a',
    fontSize: '13px',
    lineHeight: '1.5',
    marginBottom: '20px',
    maxWidth: '360px',
  },
  simulatorGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(5, 1fr)',
    gap: '8px',
    width: '100%',
  },
  simulatorBtn: {
    backgroundColor: '#2e1e1c',
    color: '#ffffff',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    borderRadius: '6px',
    padding: '8px 0',
    fontSize: '12px',
    fontWeight: '700',
    cursor: 'pointer',
  }
};

export default QrScannerModal;
