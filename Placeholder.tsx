import React from 'react';

interface PlaceholderProps {
  icon: React.ReactNode;
  title: string;
  message: string;
}

const Placeholder: React.FC<PlaceholderProps> = ({ icon, title, message }) => {
  return (
    <div className="text-center py-20 animate-fade-in">
      <div className="mx-auto h-16 w-16 text-slate-400 flex items-center justify-center bg-slate-100 rounded-full mb-4">
        {icon}
      </div>
      <h3 className="mt-2 text-xl font-semibold text-slate-800">{title}</h3>
      <p className="mt-1 text-base text-slate-500 max-w-md mx-auto">{message}</p>
    </div>
  );
};

export default Placeholder;