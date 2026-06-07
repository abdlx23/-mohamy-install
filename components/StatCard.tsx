
import React from 'react';

interface StatCardProps {
  title: string;
  value: string;
}

const StatCard: React.FC<StatCardProps> = ({ title, value }) => {
  return (
    <div className="bg-gray-800 p-6 rounded-xl shadow-lg flex flex-col justify-between hover:bg-gray-700 transition-colors">
      <h4 className="text-gray-400 text-md font-semibold">{title}</h4>
      <p className="text-3xl font-bold text-white mt-2">{value}</p>
    </div>
  );
};

export default StatCard;
