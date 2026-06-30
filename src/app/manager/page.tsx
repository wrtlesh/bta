'use client';

import { useState, useEffect } from 'react';

interface Approval {
  id: string;
  tripId: string;
  employeeName: string;
  destination: string;
  dates: { departure: string; return: string };
  selectedFlight: {
    outbound: { airline: string; flightNumber: string; price: number };
    return: { airline: string; flightNumber: string; price: number };
  };
  selectedHotel: { name: string; totalPrice: number; pricePerNight: number; starRating: number; distanceToVenue: number };
  totalCost: number;
  budget: number;
  status: string;
  sessionId: string;
}

export default function ManagerPage() {
  const [approvals, setApprovals] = useState<Approval[]>([]);
  const [rejectionReason, setRejectionReason] = useState('');
  const [showRejectInput, setShowRejectInput] = useState<string | null>(null);
  const [actionTaken, setActionTaken] = useState<Record<string, string>>({});

  const fetchApprovals = async () => {
    try {
      const res = await fetch('/api/approvals');
      const data = await res.json();
      setApprovals(data.approvals || []);
    } catch {
      // Silently retry
    }
  };

  useEffect(() => {
    fetchApprovals();
    const interval = setInterval(fetchApprovals, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleDecision = async (approvalId: string, decision: 'approved' | 'rejected') => {
    try {
      await fetch(`/api/approvals/${approvalId}/decide`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ decision, reason: rejectionReason || undefined }),
      });
      setActionTaken(prev => ({ ...prev, [approvalId]: decision }));
      setShowRejectInput(null);
      setRejectionReason('');
      // Re-fetch after short delay
      setTimeout(fetchApprovals, 500);
    } catch {
      alert('Failed to submit decision');
    }
  };

  return (
    <div className="flex-1 max-w-3xl mx-auto w-full px-4 py-6">
      <h1 className="text-xl font-bold text-gray-800 mb-4">📋 Pending Approvals</h1>

      {approvals.length === 0 && Object.keys(actionTaken).length === 0 && (
        <div className="text-center py-12 text-gray-500">
          <p className="text-lg">No pending approvals</p>
          <p className="text-sm mt-1">Approvals will appear here when employees submit trips.</p>
        </div>
      )}

      {Object.entries(actionTaken).map(([id, decision]) => (
        <div key={id} className={`mb-4 p-4 rounded-lg border-2 ${decision === 'approved' ? 'border-green-300 bg-green-50' : 'border-red-300 bg-red-50'}`}>
          <p className={`font-semibold ${decision === 'approved' ? 'text-green-700' : 'text-red-700'}`}>
            {decision === 'approved' ? '✅ Approved' : '❌ Rejected'}
          </p>
        </div>
      ))}

      <div className="space-y-4">
        {approvals.map(approval => (
          <div key={approval.id} className="bg-white border-2 border-blue-200 rounded-lg p-5 shadow-sm">
            <div className="flex justify-between items-start mb-3">
              <h3 className="font-semibold text-lg text-gray-800">
                Trip Request from {approval.employeeName}
              </h3>
              <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded-full font-medium">
                Pending
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm mb-4">
              <div>
                <span className="text-gray-500">Destination:</span>
                <span className="ml-1 font-medium">{approval.destination}</span>
              </div>
              <div>
                <span className="text-gray-500">Dates:</span>
                <span className="ml-1 font-medium">{approval.dates.departure} → {approval.dates.return}</span>
              </div>
              <div>
                <span className="text-gray-500">Flights:</span>
                <span className="ml-1 font-medium">
                  {approval.selectedFlight.outbound.airline} {approval.selectedFlight.outbound.flightNumber} + {approval.selectedFlight.return.flightNumber}
                  (€{approval.selectedFlight.outbound.price + approval.selectedFlight.return.price})
                </span>
              </div>
              <div>
                <span className="text-gray-500">Hotel:</span>
                <span className="ml-1 font-medium">
                  {approval.selectedHotel.name}
                  {approval.selectedHotel.starRating > 0 && <span className="ml-1 text-yellow-600">{'★'.repeat(approval.selectedHotel.starRating)}</span>}
                  {' '}(€{approval.selectedHotel.pricePerNight}/night, total €{approval.selectedHotel.totalPrice})
                </span>
              </div>
              <div>
                <span className="text-gray-500">Total Cost:</span>
                <span className="ml-1 font-bold text-blue-700">€{approval.totalCost}</span>
              </div>
              <div>
                <span className="text-gray-500">Budget:</span>
                <span className={`ml-1 font-medium ${approval.totalCost <= approval.budget ? 'text-green-600' : 'text-red-600'}`}>
                  €{approval.budget} {approval.totalCost <= approval.budget ? '✓' : '⚠️ Over'}
                </span>
              </div>
            </div>

            {showRejectInput === approval.id ? (
              <div className="space-y-2">
                <input
                  type="text"
                  value={rejectionReason}
                  onChange={e => setRejectionReason(e.target.value)}
                  placeholder="Reason for rejection..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                />
                <div className="flex gap-2">
                  <button
                    onClick={() => handleDecision(approval.id, 'rejected')}
                    className="px-4 py-2 bg-red-600 text-white text-sm rounded-md hover:bg-red-700"
                  >
                    Confirm Rejection
                  </button>
                  <button
                    onClick={() => { setShowRejectInput(null); setRejectionReason(''); }}
                    className="px-4 py-2 bg-gray-200 text-gray-700 text-sm rounded-md hover:bg-gray-300"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex gap-2">
                <button
                  onClick={() => handleDecision(approval.id, 'approved')}
                  className="px-5 py-2 bg-green-600 text-white rounded-md font-medium text-sm hover:bg-green-700 transition-colors"
                >
                  ✓ Approve
                </button>
                <button
                  onClick={() => setShowRejectInput(approval.id)}
                  className="px-5 py-2 bg-red-600 text-white rounded-md font-medium text-sm hover:bg-red-700 transition-colors"
                >
                  ✗ Reject
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
