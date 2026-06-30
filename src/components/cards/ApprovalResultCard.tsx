'use client';

import { CardModel } from '@/core/cards/types';

interface ApprovalResultData extends CardModel {
  type: 'approval-result';
  body: {
    status: 'approved' | 'rejected';
    reason?: string;
    message: string;
  };
}

export function ApprovalResultCardComponent({ card }: { card: CardModel }) {
  const data = card as ApprovalResultData;
  const isApproved = data.body.status === 'approved';

  return (
    <div className={`p-4 rounded-lg border-2 ${isApproved ? 'border-green-300 bg-green-50' : 'border-red-300 bg-red-50'}`}>
      <div className={`font-semibold text-lg ${isApproved ? 'text-green-700' : 'text-red-700'}`}>
        {data.title}
      </div>
      <p className="mt-1 text-sm text-gray-700">{data.body.message}</p>
    </div>
  );
}
