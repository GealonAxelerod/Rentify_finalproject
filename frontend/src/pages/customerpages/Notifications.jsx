import { Bell, Trash2, XCircle, AlertTriangle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
<<<<<<< HEAD:frontend/src/pages/customerpages/Notifications.jsx
import { useState } from 'react';
import { useApp } from '../../contexts/AppContext';
=======
import { useState, useEffect, useRef, useCallback } from 'react';
import { useApp } from '../contexts/AppContext';
>>>>>>> origin:frontend/src/pages/Notifications.jsx

export default function Notifications() {
  const navigate = useNavigate();
  const {
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    clearNotifications,
    deleteNotification,
  } = useApp();

  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [contextMenu, setContextMenu] = useState(null); // { notifId, x, y }
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const contextMenuRef = useRef(null);

  // Close context menu on outside click or scroll
  const closeContext = useCallback(() => setContextMenu(null), []);

  useEffect(() => {
    if (!contextMenu) return;
    const handler = (e) => {
      if (contextMenuRef.current && !contextMenuRef.current.contains(e.target)) {
        closeContext();
      }
    };
    document.addEventListener('mousedown', handler);
    document.addEventListener('scroll', closeContext, true);
    return () => {
      document.removeEventListener('mousedown', handler);
      document.removeEventListener('scroll', closeContext, true);
    };
  }, [contextMenu, closeContext]);

  const handleRightClick = (e, notifId) => {
    e.preventDefault();
    setDeleteConfirmId(null); // close any open confirm
    setContextMenu({ notifId, x: e.clientX, y: e.clientY });
  };

  const handleDeleteClick = (notifId) => {
    setContextMenu(null);
    setDeleteConfirmId(notifId);
  };

  const confirmDelete = (notifId) => {
    deleteNotification(notifId);
    setDeleteConfirmId(null);
  };

  const clearAll = () => {
    clearNotifications();
    setShowClearConfirm(false);
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'booking':   return '📅';
      case 'message':   return '💬';
      case 'extension': return '⏰';
      case 'system':    return '💳';
      default:          return '🔔';
    }
  };

  return (
    <div className="page" onClick={closeContext}>
      {/* Header */}
      <div style={{
        background: 'white',
        padding: '16px 20px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        borderBottom: '1px solid #E2E8F0',
        position: 'sticky', top: 0, zIndex: 50,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button
            onClick={() => navigate(-1)}
            style={{
              width: 32, height: 32, borderRadius: '50%',
              background: '#F1F5F9', border: 'none', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 16, color: '#0F172A', transition: 'background 0.15s',
            }}
            onMouseEnter={e => e.currentTarget.style.background = '#E2E8F0'}
            onMouseLeave={e => e.currentTarget.style.background = '#F1F5F9'}
          >←</button>
          <h1 style={{ fontSize: 20, fontWeight: 700, color: '#0F172A' }}>Notifications</h1>
        </div>
        {notifications.some(n => !n.read) && (
          <button
            onClick={markAllNotificationsRead}
            style={{
              fontSize: 13, color: '#2563EB', fontWeight: 600,
              background: 'none', border: 'none', cursor: 'pointer',
              padding: '6px 10px', borderRadius: 8,
              transition: 'background 0.15s',
            }}
            onMouseEnter={e => e.currentTarget.style.background = '#EEF2FF'}
            onMouseLeave={e => e.currentTarget.style.background = 'none'}
          >
            Mark all read
          </button>
        )}
      </div>

      <div style={{ padding: '16px 20px' }}>

        {/* Clear All button */}
        {notifications.length > 0 && !showClearConfirm && (
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 12 }}>
            <button
              onClick={() => setShowClearConfirm(true)}
              style={{
                display: 'flex', alignItems: 'center', gap: 5,
                fontSize: 13, color: '#EF4444', fontWeight: 500,
                background: 'none', border: 'none', cursor: 'pointer',
                padding: '6px 10px', borderRadius: 8,
                transition: 'background 0.15s',
              }}
              onMouseEnter={e => e.currentTarget.style.background = '#FEF2F2'}
              onMouseLeave={e => e.currentTarget.style.background = 'none'}
            >
              <Trash2 size={14} /> Clear all
            </button>
          </div>
        )}

        {/* Clear All confirmation */}
        {showClearConfirm && (
          <div style={{
            padding: 16, background: '#FEF2F2', borderRadius: 12,
            border: '1px solid #FECACA', marginBottom: 16,
            display: 'flex', flexDirection: 'column', gap: 12,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <XCircle size={20} color="#EF4444" />
              <span style={{ fontSize: 14, fontWeight: 600, color: '#0F172A' }}>
                Clear all notifications?
              </span>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                onClick={() => setShowClearConfirm(false)}
                style={{
                  flex: 1, padding: '10px', borderRadius: 8,
                  border: '1.5px solid #E2E8F0', background: 'white',
                  fontSize: 14, fontWeight: 500, color: '#64748B', cursor: 'pointer',
                  transition: 'all 0.15s',
                }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = '#94A3B8'; e.currentTarget.style.background = '#F8FAFC'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = '#E2E8F0'; e.currentTarget.style.background = 'white'; }}
              >Cancel</button>
              <button
                onClick={clearAll}
                style={{
                  flex: 1, padding: '10px', borderRadius: 8,
                  background: '#EF4444', color: 'white',
                  fontSize: 14, fontWeight: 600, border: 'none', cursor: 'pointer',
                  transition: 'all 0.15s',
                }}
                onMouseEnter={e => { e.currentTarget.style.background = '#DC2626'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
                onMouseLeave={e => { e.currentTarget.style.background = '#EF4444'; e.currentTarget.style.transform = ''; }}
              >Clear All</button>
            </div>
          </div>
        )}

        {/* Empty state */}
        {notifications.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 20px' }}>
            <Bell size={48} color="#CBD5E1" style={{ margin: '0 auto 16px' }} />
            <p style={{ color: '#64748B', fontWeight: 600 }}>No notifications</p>
            <p style={{ color: '#94A3B8', fontSize: 13, marginTop: 4 }}>You're all caught up!</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {notifications.map(notif => (
              <div key={notif.id}>
                {/* Notification row */}
                <div
                  onClick={() => { markNotificationRead(notif.id); setDeleteConfirmId(null); }}
                  onContextMenu={(e) => handleRightClick(e, notif.id)}
                  style={{
                    display: 'flex', gap: 12,
                    padding: '13px 12px',
                    borderRadius: 12,
                    background: notif.read ? 'transparent' : '#EEF2FF',
                    cursor: 'pointer',
                    transition: 'background 0.15s, box-shadow 0.15s',
                    userSelect: 'none',
                    position: 'relative',
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.background = notif.read ? '#F1F5F9' : '#E0E7FF';
                    e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.06)';
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.background = notif.read ? 'transparent' : '#EEF2FF';
                    e.currentTarget.style.boxShadow = '';
                  }}
                >
                  {/* Unread dot bar */}
                  {!notif.read && (
                    <div style={{
                      position: 'absolute', left: 0, top: '50%', transform: 'translateY(-50%)',
                      width: 3, height: 32, borderRadius: 2,
                      background: '#2563EB',
                    }} />
                  )}

                  <div style={{
                    width: 44, height: 44, borderRadius: 12, flexShrink: 0,
                    background: notif.read ? '#F1F5F9' : '#DBEAFE',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 22,
                  }}>
                    {getTypeIcon(notif.type)}
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                      <p style={{
                        fontWeight: notif.read ? 500 : 700,
                        fontSize: 14, color: '#0F172A', margin: 0,
                      }}>{notif.title}</p>
                      <span style={{ fontSize: 11, color: '#94A3B8', flexShrink: 0 }}>{notif.time}</span>
                    </div>
                    <p style={{ fontSize: 13, color: '#64748B', marginTop: 2, lineHeight: 1.4 }}>
                      {notif.message}
                    </p>
                  </div>

                  {!notif.read && (
                    <div style={{
                      width: 8, height: 8, borderRadius: '50%',
                      background: '#2563EB', flexShrink: 0, marginTop: 6,
                    }} />
                  )}
                </div>

                {/* Per-notification delete confirmation (inline, below the row) */}
                {deleteConfirmId === notif.id && (
                  <div style={{
                    margin: '2px 0 6px',
                    padding: '14px 16px',
                    background: '#FEF2F2',
                    border: '1.5px solid #FECACA',
                    borderRadius: 12,
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12,
                    animation: 'fadeSlideIn 0.15s ease',
                  }}>
                    <style>{`
                      @keyframes fadeSlideIn {
                        from { opacity: 0; transform: translateY(-6px); }
                        to   { opacity: 1; transform: translateY(0); }
                      }
                    `}</style>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <AlertTriangle size={16} color="#EF4444" />
                      <span style={{ fontSize: 13, fontWeight: 600, color: '#0F172A' }}>
                        Delete this notification?
                      </span>
                    </div>
                    <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                      <button
                        onClick={(e) => { e.stopPropagation(); setDeleteConfirmId(null); }}
                        style={{
                          padding: '6px 14px', borderRadius: 8,
                          border: '1.5px solid #E2E8F0', background: 'white',
                          fontSize: 13, fontWeight: 500, color: '#64748B', cursor: 'pointer',
                          transition: 'all 0.12s',
                        }}
                        onMouseEnter={e => { e.currentTarget.style.borderColor = '#94A3B8'; e.currentTarget.style.background = '#F8FAFC'; }}
                        onMouseLeave={e => { e.currentTarget.style.borderColor = '#E2E8F0'; e.currentTarget.style.background = 'white'; }}
                      >Cancel</button>
                      <button
                        onClick={(e) => { e.stopPropagation(); confirmDelete(notif.id); }}
                        style={{
                          padding: '6px 14px', borderRadius: 8,
                          background: '#EF4444', color: 'white',
                          fontSize: 13, fontWeight: 600, border: 'none', cursor: 'pointer',
                          display: 'flex', alignItems: 'center', gap: 5,
                          transition: 'all 0.12s',
                        }}
                        onMouseEnter={e => { e.currentTarget.style.background = '#DC2626'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
                        onMouseLeave={e => { e.currentTarget.style.background = '#EF4444'; e.currentTarget.style.transform = ''; }}
                      >
                        <Trash2 size={13} /> Delete
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Right-click context menu */}
      {contextMenu && (
        <div
          ref={contextMenuRef}
          onClick={e => e.stopPropagation()}
          style={{
            position: 'fixed',
            top: contextMenu.y,
            left: contextMenu.x,
            zIndex: 200,
            background: 'white',
            borderRadius: 12,
            boxShadow: '0 8px 30px rgba(0,0,0,0.15), 0 2px 8px rgba(0,0,0,0.08)',
            border: '1px solid #E2E8F0',
            padding: '6px',
            minWidth: 160,
            animation: 'fadeSlideIn 0.12s ease',
          }}
        >
          <button
            onClick={() => handleDeleteClick(contextMenu.notifId)}
            style={{
              width: '100%', display: 'flex', alignItems: 'center', gap: 10,
              padding: '10px 12px', borderRadius: 8,
              background: 'none', border: 'none', cursor: 'pointer',
              fontSize: 14, fontWeight: 500, color: '#EF4444',
              transition: 'background 0.12s',
              textAlign: 'left',
            }}
            onMouseEnter={e => e.currentTarget.style.background = '#FEF2F2'}
            onMouseLeave={e => e.currentTarget.style.background = 'none'}
          >
            <Trash2 size={15} color="#EF4444" />
            Delete notification
          </button>
        </div>
      )}
    </div>
  );
}
