import React from 'react';
import { OnlineStore } from '../../../components/OnlineStore';

export const StorefrontPortal: React.FC = () => {
  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <OnlineStore />
    </div>
  );
};
