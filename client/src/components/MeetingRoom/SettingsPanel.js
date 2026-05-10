import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Cog6ToothIcon,
  BellIcon,
  ShieldCheckIcon,
  GlobeAltIcon,
  ComputerDesktopIcon,
  UserGroupIcon,
  DocumentTextIcon,
  ArrowRightOnRectangleIcon
} from '@heroicons/react/24/outline';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const SettingsPanel = ({ roomId, onClose }) => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('general');
  const [settings, setSettings] = useState({
    // General Settings
    language: 'en',
    theme: 'dark',
    notifications: {
      email: true,
      push: true,
      sound: true,
      desktop: false
    },
    // Privacy Settings
    privacy: {
      profileVisibility: 'public',
      showOnlineStatus: true,
      allowDirectMessages: true,
      dataSharing: false
    },
    // Meeting Settings
    meetings: {
      defaultCamera: 'default',
      defaultMicrophone: 'default',
      videoQuality: 'hd',
      joinAudioOnEnter: false,
      joinVideoOnEnter: true,
      showPreviews: true
    },
    // Advanced Settings
    advanced: {
      enableBetaFeatures: false,
      analytics: true,
      crashReporting: true,
      debugMode: false
    }
  });

  const tabs = [
    { id: 'general', label: 'General', icon: Cog6ToothIcon },
    { id: 'privacy', label: 'Privacy', icon: ShieldCheckIcon },
    { id: 'meetings', label: 'Meetings', icon: VideoCameraIcon },
    { id: 'notifications', label: 'Notifications', icon: BellIcon },
    { id: 'advanced', label: 'Advanced', icon: ComputerDesktopIcon }
  ];

  const handleSettingChange = (category, setting, value) => {
    setSettings(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [setting]: value
      }
    }));
  };

  const handleNestedSettingChange = (category, subcategory, setting, value) => {
    setSettings(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [subcategory]: {
          ...prev[category][subcategory],
          [setting]: value
        }
      }
    }));
  };

  const saveSettings = () => {
    // Save settings to localStorage or API
    localStorage.setItem('userSettings', JSON.stringify(settings));
    toast.success('Settings saved successfully!');
  };

  const resetSettings = () => {
    const defaultSettings = {
      language: 'en',
      theme: 'dark',
      notifications: {
        email: true,
        push: true,
        sound: true,
        desktop: false
      },
      privacy: {
        profileVisibility: 'public',
        showOnlineStatus: true,
        allowDirectMessages: true,
        dataSharing: false
      },
      meetings: {
        defaultCamera: 'default',
        defaultMicrophone: 'default',
        videoQuality: 'hd',
        joinAudioOnEnter: false,
        joinVideoOnEnter: true,
        showPreviews: true
      },
      advanced: {
        enableBetaFeatures: false,
        analytics: true,
        crashReporting: true,
        debugMode: false
      }
    };
    
    setSettings(defaultSettings);
    toast.success('Settings reset to defaults');
  };

  const handleLogout = async () => {
    await logout();
    onClose();
  };

  const renderGeneralSettings = () => (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">Language</label>
        <select
          value={settings.language}
          onChange={(e) => handleSettingChange('general', 'language', e.target.value)}
          className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:border-accent-cyan focus:ring-1 focus:ring-accent-cyan transition-all duration-300 text-white"
        >
          <option value="en">English</option>
          <option value="es">Español</option>
          <option value="fr">Français</option>
          <option value="de">Deutsch</option>
          <option value="zh">中文</option>
          <option value="ja">日本語</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">Theme</label>
        <select
          value={settings.theme}
          onChange={(e) => handleSettingChange('general', 'theme', e.target.value)}
          className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:border-accent-cyan focus:ring-1 focus:ring-accent-cyan transition-all duration-300 text-white"
        >
          <option value="dark">Dark</option>
          <option value="light">Light</option>
          <option value="auto">Auto</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">Time Zone</label>
        <select
          className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:border-accent-cyan focus:ring-1 focus:ring-accent-cyan transition-all duration-300 text-white"
        >
          <option value="UTC">UTC</option>
          <option value="EST">Eastern Time</option>
          <option value="PST">Pacific Time</option>
          <option value="GMT">Greenwich Mean Time</option>
          <option value="CET">Central European Time</option>
        </select>
      </div>
    </div>
  );

  const renderPrivacySettings = () => (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">Profile Visibility</label>
        <select
          value={settings.privacy.profileVisibility}
          onChange={(e) => handleNestedSettingChange('privacy', 'privacy', 'profileVisibility', e.target.value)}
          className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:border-accent-cyan focus:ring-1 focus:ring-accent-cyan transition-all duration-300 text-white"
        >
          <option value="public">Public</option>
          <option value="private">Private</option>
          <option value="friends">Friends Only</option>
        </select>
      </div>

      <div className="space-y-3">
        <label className="flex items-center space-x-3 cursor-pointer">
          <input
            type="checkbox"
            checked={settings.privacy.showOnlineStatus}
            onChange={(e) => handleNestedSettingChange('privacy', 'privacy', 'showOnlineStatus', e.target.checked)}
            className="w-4 h-4 text-accent-cyan bg-white/5 border-white/10 rounded focus:ring-accent-cyan focus:ring-1"
          />
          <span className="text-gray-300">Show online status</span>
        </label>

        <label className="flex items-center space-x-3 cursor-pointer">
          <input
            type="checkbox"
            checked={settings.privacy.allowDirectMessages}
            onChange={(e) => handleNestedSettingChange('privacy', 'privacy', 'allowDirectMessages', e.target.checked)}
            className="w-4 h-4 text-accent-cyan bg-white/5 border-white/10 rounded focus:ring-accent-cyan focus:ring-1"
          />
          <span className="text-gray-300">Allow direct messages</span>
        </label>

        <label className="flex items-center space-x-3 cursor-pointer">
          <input
            type="checkbox"
            checked={settings.privacy.dataSharing}
            onChange={(e) => handleNestedSettingChange('privacy', 'privacy', 'dataSharing', e.target.checked)}
            className="w-4 h-4 text-accent-cyan bg-white/5 border-white/10 rounded focus:ring-accent-cyan focus:ring-1"
          />
          <span className="text-gray-300">Share usage data for improvements</span>
        </label>
      </div>
    </div>
  );

  const renderMeetingSettings = () => (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">Default Camera</label>
        <select
          value={settings.meetings.defaultCamera}
          onChange={(e) => handleNestedSettingChange('meetings', 'meetings', 'defaultCamera', e.target.value)}
          className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:border-accent-cyan focus:ring-1 focus:ring-accent-cyan transition-all duration-300 text-white"
        >
          <option value="default">System Default</option>
          <option value="front">Front Camera</option>
          <option value="back">Back Camera</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">Default Microphone</label>
        <select
          value={settings.meetings.defaultMicrophone}
          onChange={(e) => handleNestedSettingChange('meetings', 'meetings', 'defaultMicrophone', e.target.value)}
          className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:border-accent-cyan focus:ring-1 focus:ring-accent-cyan transition-all duration-300 text-white"
        >
          <option value="default">System Default</option>
          <option value="headset">Headset Microphone</option>
          <option value="builtin">Built-in Microphone</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">Video Quality</label>
        <select
          value={settings.meetings.videoQuality}
          onChange={(e) => handleNestedSettingChange('meetings', 'meetings', 'videoQuality', e.target.value)}
          className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:border-accent-cyan focus:ring-1 focus:ring-accent-cyan transition-all duration-300 text-white"
        >
          <option value="auto">Auto</option>
          <option value="4k">4K Ultra HD</option>
          <option value="1080p">1080p Full HD</option>
          <option value="720p">720p HD</option>
          <option value="480p">480p SD</option>
        </select>
      </div>

      <div className="space-y-3">
        <label className="flex items-center space-x-3 cursor-pointer">
          <input
            type="checkbox"
            checked={settings.meetings.joinAudioOnEnter}
            onChange={(e) => handleNestedSettingChange('meetings', 'meetings', 'joinAudioOnEnter', e.target.checked)}
            className="w-4 h-4 text-accent-cyan bg-white/5 border-white/10 rounded focus:ring-accent-cyan focus:ring-1"
          />
          <span className="text-gray-300">Join with audio on</span>
        </label>

        <label className="flex items-center space-x-3 cursor-pointer">
          <input
            type="checkbox"
            checked={settings.meetings.joinVideoOnEnter}
            onChange={(e) => handleNestedSettingChange('meetings', 'meetings', 'joinVideoOnEnter', e.target.checked)}
            className="w-4 h-4 text-accent-cyan bg-white/5 border-white/10 rounded focus:ring-accent-cyan focus:ring-1"
          />
          <span className="text-gray-300">Join with video on</span>
        </label>

        <label className="flex items-center space-x-3 cursor-pointer">
          <input
            type="checkbox"
            checked={settings.meetings.showPreviews}
            onChange={(e) => handleNestedSettingChange('meetings', 'meetings', 'showPreviews', e.target.checked)}
            className="w-4 h-4 text-accent-cyan bg-white/5 border-white/10 rounded focus:ring-accent-cyan focus:ring-1"
          />
          <span className="text-gray-300">Show video previews</span>
        </label>
      </div>
    </div>
  );

  const renderNotificationSettings = () => (
    <div className="space-y-6">
      <div className="space-y-3">
        <label className="flex items-center space-x-3 cursor-pointer">
          <input
            type="checkbox"
            checked={settings.notifications.email}
            onChange={(e) => handleNestedSettingChange('notifications', 'notifications', 'email', e.target.checked)}
            className="w-4 h-4 text-accent-cyan bg-white/5 border-white/10 rounded focus:ring-accent-cyan focus:ring-1"
          />
          <span className="text-gray-300">Email notifications</span>
        </label>

        <label className="flex items-center space-x-3 cursor-pointer">
          <input
            type="checkbox"
            checked={settings.notifications.push}
            onChange={(e) => handleNestedSettingChange('notifications', 'notifications', 'push', e.target.checked)}
            className="w-4 h-4 text-accent-cyan bg-white/5 border-white/10 rounded focus:ring-accent-cyan focus:ring-1"
          />
          <span className="text-gray-300">Push notifications</span>
        </label>

        <label className="flex items-center space-x-3 cursor-pointer">
          <input
            type="checkbox"
            checked={settings.notifications.sound}
            onChange={(e) => handleNestedSettingChange('notifications', 'notifications', 'sound', e.target.checked)}
            className="w-4 h-4 text-accent-cyan bg-white/5 border-white/10 rounded focus:ring-accent-cyan focus:ring-1"
          />
          <span className="text-gray-300">Sound notifications</span>
        </label>

        <label className="flex items-center space-x-3 cursor-pointer">
          <input
            type="checkbox"
            checked={settings.notifications.desktop}
            onChange={(e) => handleNestedSettingChange('notifications', 'notifications', 'desktop', e.target.checked)}
            className="w-4 h-4 text-accent-cyan bg-white/5 border-white/10 rounded focus:ring-accent-cyan focus:ring-1"
          />
          <span className="text-gray-300">Desktop notifications</span>
        </label>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">Notification Schedule</label>
        <select
          className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:border-accent-cyan focus:ring-1 focus:ring-accent-cyan transition-all duration-300 text-white"
        >
          <option value="all">All notifications</option>
          <option value="important">Important only</option>
          <option value="meetings">Meeting reminders</option>
          <option value="none">Do not disturb</option>
        </select>
      </div>
    </div>
  );

  const renderAdvancedSettings = () => (
    <div className="space-y-6">
      <div className="space-y-3">
        <label className="flex items-center space-x-3 cursor-pointer">
          <input
            type="checkbox"
            checked={settings.advanced.enableBetaFeatures}
            onChange={(e) => handleNestedSettingChange('advanced', 'advanced', 'enableBetaFeatures', e.target.checked)}
            className="w-4 h-4 text-accent-cyan bg-white/5 border-white/10 rounded focus:ring-accent-cyan focus:ring-1"
          />
          <span className="text-gray-300">Enable beta features</span>
        </label>

        <label className="flex items-center space-x-3 cursor-pointer">
          <input
            type="checkbox"
            checked={settings.advanced.analytics}
            onChange={(e) => handleNestedSettingChange('advanced', 'advanced', 'analytics', e.target.checked)}
            className="w-4 h-4 text-accent-cyan bg-white/5 border-white/10 rounded focus:ring-accent-cyan focus:ring-1"
          />
          <span className="text-gray-300">Share analytics data</span>
        </label>

        <label className="flex items-center space-x-3 cursor-pointer">
          <input
            type="checkbox"
            checked={settings.advanced.crashReporting}
            onChange={(e) => handleNestedSettingChange('advanced', 'advanced', 'crashReporting', e.target.checked)}
            className="w-4 h-4 text-accent-cyan bg-white/5 border-white/10 rounded focus:ring-accent-cyan focus:ring-1"
          />
          <span className="text-gray-300">Automatic crash reporting</span>
        </label>

        <label className="flex items-center space-x-3 cursor-pointer">
          <input
            type="checkbox"
            checked={settings.advanced.debugMode}
            onChange={(e) => handleNestedSettingChange('advanced', 'advanced', 'debugMode', e.target.checked)}
            className="w-4 h-4 text-accent-cyan bg-white/5 border-white/10 rounded focus:ring-accent-cyan focus:ring-1"
          />
          <span className="text-gray-300">Debug mode (developers only)</span>
        </label>
      </div>

      <div className="pt-4 border-t border-white/10">
        <h4 className="text-white font-medium mb-3">Account Actions</h4>
        <div className="space-y-3">
          <button className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-left text-gray-300 hover:bg-white/10 transition-all duration-300">
            Export my data
          </button>
          <button className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-left text-gray-300 hover:bg-white/10 transition-all duration-300">
            Download meeting history
          </button>
          <button className="w-full px-4 py-2 bg-red-500/20 border border-red-500/50 rounded-lg text-left text-red-400 hover:bg-red-500/30 transition-all duration-300">
            Delete my account
          </button>
        </div>
      </div>
    </div>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 'general':
        return renderGeneralSettings();
      case 'privacy':
        return renderPrivacySettings();
      case 'meetings':
        return renderMeetingSettings();
      case 'notifications':
        return renderNotificationSettings();
      case 'advanced':
        return renderAdvancedSettings();
      default:
        return renderGeneralSettings();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        onClick={(e) => e.stopPropagation()}
        className="glass-effect-dark rounded-2xl border border-white/10 max-w-4xl w-full max-h-[90vh] overflow-hidden"
      >
        {/* Header */}
        <div className="p-6 border-b border-white/10">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold gradient-text">Settings</h2>
            <button
              onClick={onClose}
              className="p-2 rounded-lg glass-effect hover:bg-white/10 text-gray-300"
            >
              ×
            </button>
          </div>
        </div>

        <div className="flex h-[60vh]">
          {/* Sidebar */}
          <div className="w-64 p-4 border-r border-white/10">
            <div className="space-y-2">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-300 ${
                      activeTab === tab.id
                        ? 'bg-gradient-to-r from-accent-cyan to-accent-purple text-white'
                        : 'glass-effect hover:bg-white/10 text-gray-300'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-8 pt-8 border-t border-white/10">
              <div className="space-y-2">
                <button className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg glass-effect hover:bg-white/10 text-gray-300">
                  <UserGroupIcon className="w-5 h-5" />
                  <span>Account</span>
                </button>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg glass-effect hover:bg-red-500/20 text-red-400"
                >
                  <ArrowRightOnRectangleIcon className="w-5 h-5" />
                  <span>Logout</span>
                </button>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 p-6 overflow-y-auto">
            {renderTabContent()}
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-white/10">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-400">
              Signed in as {user?.email}
            </div>
            <div className="flex space-x-3">
              <button
                onClick={resetSettings}
                className="px-4 py-2 glass-effect hover:bg-white/10 text-gray-300 rounded-lg transition-all duration-300"
              >
                Reset to Defaults
              </button>
              <button
                onClick={saveSettings}
                className="px-4 py-2 bg-gradient-to-r from-accent-cyan to-accent-purple text-white rounded-lg hover:shadow-neon-cyan transition-all duration-300"
              >
                Save Settings
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default SettingsPanel;
