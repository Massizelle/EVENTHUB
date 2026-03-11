import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useFetch } from '../hooks/useFetch';
import { eventsService, participantsService, registrationsService } from '../services/events';
import { useAuth } from '../context/AuthContext';

export default function EventDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isEditor } = useAuth();
  const [selectedParticipant, setSelectedParticipant] = useState('');
  const [regError, setRegError] = useState('');
  const [regLoading, setRegLoading] = useState(false);

  const { data: event, loading, error, reload } = useFetch(() => eventsService.getById(id), [id]);
  const { data: eventParticipants, reload: reloadParticipants } = useFetch(() => eventsService.getParticipants(id), [id]);
  const { data: allParticipants } = useFetch(() => participantsService.getAll());

  const handleDelete = async () => {
    if (!confirm('Delete this event?')) return;
    await eventsService.delete(id);
    navigate('/events');
  };

  const handleRegister = async () => {
    if (!selectedParticipant) return;
    setRegLoading(true);
    setRegError('');
    try {
      await registrationsService.create({ event: id, participant: selectedParticipant });
      setSelectedParticipant('');
      reloadParticipants();
      reload();
    } catch (err) {
      setRegError(JSON.stringify(err.response?.data || 'Registration failed'));
    } finally {
      setRegLoading(false);
    }
  };

  if (loading) return <p>Loading...</p>;
  if (error) return <p style={{ color: '#dc2626' }}>{error}</p>;
  if (!event) return null;

  const participants = eventParticipants || [];
  const registeredIds = new Set(participants.map(p => p.id));
  const available = (allParticipants?.results || allParticipants || []).filter(p => !registeredIds.has(p.id));

  return (
    <div style={{ maxWidth: 800 }}>
      <button onClick={() => navigate('/events')} style={{ background: 'none', border: 'none', color: '#3b82f6', cursor: 'pointer', marginBottom: 16, fontSize: 15 }}>
        ← Back to Events
      </button>

      <div style={{ background: 'white', borderRadius: 10, padding: '2rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', marginBottom: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h1 style={{ margin: '0 0 8px', color: '#1e293b' }}>{event.title}</h1>
            <span style={{
              background: event.status === 'published' ? '#dcfce7' : '#f1f5f9',
              color: event.status === 'published' ? '#15803d' : '#64748b',
              padding: '4px 14px', borderRadius: 20, fontSize: 13, fontWeight: 500
            }}>{event.status}</span>
          </div>
          {isEditor && (
            <button onClick={handleDelete} style={{ background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca', borderRadius: 6, padding: '8px 16px', cursor: 'pointer' }}>
              Delete
            </button>
          )}
        </div>
        <div style={{ marginTop: 20, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          {[
            { label: '📅 Start', value: new Date(event.start_date).toLocaleString() },
            { label: '📅 End', value: new Date(event.end_date).toLocaleString() },
            { label: '📍 Location', value: event.location || '—' },
            { label: '👥 Capacity', value: event.max_participants ? `${event.participant_count}/${event.max_participants}` : `${event.participant_count} registered` },
          ].map(({ label, value }) => (
            <div key={label} style={{ background: '#f8fafc', borderRadius: 8, padding: '12px 16px' }}>
              <div style={{ fontSize: 13, color: '#64748b' }}>{label}</div>
              <div style={{ fontWeight: 500, marginTop: 2 }}>{value}</div>
            </div>
          ))}
        </div>
        {event.description && (
          <div style={{ marginTop: 20 }}>
            <div style={{ fontWeight: 600, marginBottom: 6, color: '#374151' }}>Description</div>
            <p style={{ color: '#4b5563', lineHeight: 1.6, margin: 0 }}>{event.description}</p>
          </div>
        )}
      </div>

      {/* Registered Participants */}
      <div style={{ background: 'white', borderRadius: 10, padding: '1.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
        <h2 style={{ marginTop: 0, color: '#1e293b' }}>Registered Participants ({participants.length})</h2>

        {isEditor && !event.is_full && (
          <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
            <select value={selectedParticipant} onChange={e => setSelectedParticipant(e.target.value)}
              style={{ flex: 1, padding: '8px 12px', borderRadius: 6, border: '1px solid #d1d5db' }}>
              <option value="">Select a participant to register...</option>
              {available.map(p => (
                <option key={p.id} value={p.id}>{p.full_name || `${p.first_name} ${p.last_name}`} ({p.email})</option>
              ))}
            </select>
            <button onClick={handleRegister} disabled={!selectedParticipant || regLoading}
              style={{ background: '#3b82f6', color: 'white', border: 'none', borderRadius: 6, padding: '8px 20px', cursor: 'pointer', fontWeight: 600, opacity: !selectedParticipant ? 0.5 : 1 }}>
              {regLoading ? 'Registering...' : 'Register'}
            </button>
          </div>
        )}
        {regError && <p style={{ color: '#dc2626' }}>{regError}</p>}

        {participants.length === 0 ? (
          <p style={{ color: '#64748b' }}>No participants registered yet.</p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #e2e8f0' }}>
                {['Name', 'Email', 'Phone'].map(h => (
                  <th key={h} style={{ textAlign: 'left', padding: '8px 12px', color: '#64748b' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {participants.map(p => (
                <tr key={p.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '10px 12px' }}>{p.full_name || `${p.first_name} ${p.last_name}`}</td>
                  <td style={{ padding: '10px 12px', color: '#64748b' }}>{p.email}</td>
                  <td style={{ padding: '10px 12px', color: '#64748b' }}>{p.phone || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
