import React, { useState } from 'react';
import { Tab } from '../types';
import { Menu, X, Calculator, Lock } from 'lucide-react';

interface HeaderProps {
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
}

const Header: React.FC<HeaderProps> = ({ activeTab, onTabChange }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navItems = [
    { label: 'Home', value: Tab.HOME },
    { label: 'About Us', value: Tab.ABOUT },
    { label: 'Tax Estimator', value: Tab.CALCULATOR },
    { label: 'Contact Us', value: Tab.CONTACT },
  ];

  return (
    <header className="bg-brand-900 text-white sticky top-0 z-50 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* Logo */}
          <div 
            className="flex items-center space-x-3 cursor-pointer shrink-0" 
            onClick={() => onTabChange(Tab.HOME)}
          >
            <div className="bg-accent-500 p-2 rounded-lg shrink-0">
              <Calculator className="h-6 w-6 text-white" />
            </div>
            <div className="flex flex-col">
              <h1 className="text-lg md:text-xl font-bold leading-tight">PaiWise Accounting & Tax LLC</h1>
              <span className="text-[10px] md:text-xs text-brand-200 mt-0.5 leading-tight">CPA firm registered with Virginia Board of Accountancy</span>
            </div>
          </div>

          {/* Desktop/Tablet Navigation - visible from small screens up to ensure it doesn't disappear */}
          <nav className="hidden sm:flex items-center space-x-3 md:space-x-5 lg:space-x-8">
            {navItems.map((item) => (
              <button
                key={item.value}
                onClick={() => onTabChange(item.value)}
                className={`text-sm font-semibold transition-colors duration-200 whitespace-nowrap py-2 border-b-2 ${
                  activeTab === item.value
                    ? 'text-accent-500 border-accent-500'
                    : 'text-gray-100 border-transparent hover:text-white hover:border-gray-400'
                }`}
              >
                {item.label}
              </button>
            ))}
            <button
              onClick={() => onTabChange(Tab.PORTAL)}
              className={`inline-flex items-center text-sm font-semibold whitespace-nowrap px-4 py-2 rounded-lg border transition-colors duration-200 ${
                activeTab === Tab.PORTAL
                  ? 'bg-accent-500 border-accent-500 text-white'
                  : 'border-accent-500 text-accent-500 hover:bg-accent-500 hover:text-white'
              }`}
            >
              <Lock className="h-4 w-4 mr-1.5" />
              Client Portal
            </button>
          </nav>

          {/* Mobile Menu Button - Only show on very small screens */}
          <div className="sm:hidden">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="text-gray-200 hover:text-white focus:outline-none p-2"
              aria-label="Toggle navigation"
            >
              {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Dropdown */}
      {isMobileMenuOpen && (
        <div className="sm:hidden bg-brand-800 border-t border-brand-700 shadow-xl">
          <div className="px-2 pt-2 pb-3 space-y-1">
            {navItems.map((item) => (
              <button
                key={item.value}
                onClick={() => {
                  onTabChange(item.value);
                  setIsMobileMenuOpen(false);
                }}
                className={`block w-full text-left px-4 py-3 rounded-md text-base font-medium ${
                  activeTab === item.value
                    ? 'bg-brand-900 text-accent-500'
                    : 'text-gray-100 hover:bg-brand-700'
                }`}
              >
                {item.label}
              </button>
            ))}
            <button
              onClick={() => {
                onTabChange(Tab.PORTAL);
                setIsMobileMenuOpen(false);
              }}
              className="flex items-center w-full text-left px-4 py-3 rounded-md text-base font-semibold bg-accent-500 text-white hover:bg-accent-600"
            >
              <Lock className="h-4 w-4 mr-2" />
              Client Portal
            </button>
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;