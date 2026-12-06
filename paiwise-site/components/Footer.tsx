import React from 'react';
import { Tab } from '../types';
import { Phone, Mail, MapPin, Linkedin, Facebook, Twitter } from 'lucide-react';

interface FooterProps {
  onNavigate: (tab: Tab) => void;
}

const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="bg-brand-900 text-brand-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Company Info */}
          <div className="space-y-4">
            <h3 className="text-white text-lg font-bold">SumitWise Accounting and Consulting LLC</h3>
            <p className="text-sm leading-relaxed text-brand-200">
              Providing expert tax strategies, accounting solutions, and financial peace of mind for individuals and businesses.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="text-brand-200 hover:text-accent-500 transition-colors"><Linkedin className="h-5 w-5" /></a>
              <a href="#" className="text-brand-200 hover:text-accent-500 transition-colors"><Facebook className="h-5 w-5" /></a>
              <a href="#" className="text-brand-200 hover:text-accent-500 transition-colors"><Twitter className="h-5 w-5" /></a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white text-lg font-bold mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li><button onClick={() => onNavigate(Tab.HOME)} className="hover:text-white transition-colors text-left text-sm">Home</button></li>
              <li><button onClick={() => onNavigate(Tab.SERVICES)} className="hover:text-white transition-colors text-left text-sm">Services</button></li>
              <li><button onClick={() => onNavigate(Tab.ABOUT)} className="hover:text-white transition-colors text-left text-sm">About Us</button></li>
              <li><button onClick={() => onNavigate(Tab.CALCULATOR)} className="hover:text-white transition-colors text-left text-sm">Tax Estimator</button></li>
              <li><button onClick={() => onNavigate(Tab.FAQ)} className="hover:text-white transition-colors text-left text-sm">FAQ</button></li>
              <li><button onClick={() => onNavigate(Tab.CONTACT)} className="hover:text-white transition-colors text-left text-sm">Contact Us</button></li>
              <li><button onClick={() => onNavigate(Tab.PORTAL)} className="hover:text-white transition-colors text-left text-sm">Client Portal</button></li>
            </ul>
          </div>

          {/* Services */}
          <div>
            <h3 className="text-white text-lg font-bold mb-4">Services</h3>
            <ul className="space-y-2 text-sm text-brand-200">
              <li>Individual Tax Preparation &amp; Planning</li>
              <li>Business Tax Preparation &amp; Planning</li>
              <li>Bookkeeping</li>
              <li>Payroll</li>
              <li>CFO Services</li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="text-white text-lg font-bold mb-4">Contact</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start">
                <MapPin className="h-5 w-5 mr-2 text-accent-500 shrink-0" />
                <span className="text-brand-100">Ashburn, Virginia<br/><span className="text-xs font-bold text-accent-500 uppercase tracking-tighter">By appointment only</span></span>
              </li>
              <li className="flex items-center">
                <Phone className="h-5 w-5 mr-2 text-accent-500 shrink-0" />
                <span className="text-brand-100">(571) 604-8919</span>
              </li>
              <li className="flex items-center">
                <Mail className="h-5 w-5 mr-2 text-accent-500 shrink-0" />
                <span className="text-brand-100">contact@sumitwise.com</span>
              </li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-brand-800 mt-12 pt-8 text-center">
          <p className="text-xs text-brand-400 mb-6">&copy; {new Date().getFullYear()} SumitWise Accounting and Consulting LLC. All rights reserved.</p>
          
          {/* Disclosure */}
          <div className="max-w-4xl mx-auto text-[10px] md:text-xs text-brand-300 leading-relaxed space-y-3 px-6 py-6 bg-brand-800/40 rounded-lg border border-brand-800">
            <h4 className="text-white font-bold uppercase tracking-wider">Disclosure</h4>
            <p>
              SumitWise Accounting and Consulting LLC provides tax preparation and planning, bookkeeping, payroll, and CFO advisory services. All client work is performed by our team in the United States.
            </p>
            <p>
              Information on this website is general in nature and is not tax, legal, or financial advice for your specific situation. Please contact us to discuss your circumstances.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;