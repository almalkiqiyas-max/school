
import React from 'react';

interface FooterProps {
  schoolName: string;
}

const Footer: React.FC<FooterProps> = ({ schoolName }) => {
  const currentYear = new Date().getFullYear();
  return (
    <footer className="bg-white border-t border-slate-200 print:hidden">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4 text-center text-sm text-slate-500">
        <p>&copy; {currentYear} {schoolName}. جميع الحقوق محفوظة.</p>
      </div>
    </footer>
  );
};

export default Footer;
