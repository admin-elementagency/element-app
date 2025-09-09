'use client';

import { useState } from 'react';
import { Calendar, Clock, Users, Heart, Share, BarChart3, TrendingUp } from 'lucide-react';

interface QueuedPost {
  id: string;
  content: string;
  platform: string;
  scheduledTime: string;
  status: 'scheduled' | 'publishing' | 'published' | 'failed';
  media?: string;
  hashtags: string[];
}

interface Analytics {
  platform: string;
  followers: number;
  engagement: number;
  reach: number;
  posts: number;
  growth: number;
}

const SocialPage = () => {
  const [activeTab, setActiveTab] = useState<'queue' | 'analytics'>('queue');
  
  const [queuedPosts] = useState<QueuedPost[]>([
    {
      id: '1',
      content: 'Excited to share our latest project! 🚀 Check out how we transformed this brand\'s digital presence.',
      platform: 'Instagram',
      scheduledTime: '2024-09-08 09:00',
      status: 'scheduled',
      media: 'project-showcase.jpg',
      hashtags: ['#DigitalMarketing', '#BrandTransformation', '#Success']
    },
    {
      id: '2',
      content: 'Monday motivation: Your brand story matters. Let us help you tell it in a way that resonates with your audience.',
      platform: 'LinkedIn',
      scheduledTime: '2024-09-08 14:30',
      status: 'scheduled',
      hashtags: ['#MondayMotivation', '#BrandStory', '#Marketing']
    },
    {
      id: '3',
      content: 'Behind the scenes: Our creative team brainstorming the next big campaign. Innovation never stops! 💡',
      platform: 'Twitter',
      scheduledTime: '2024-09-08 16:00',
      status: 'publishing',
      hashtags: ['#BehindTheScenes', '#Innovation', '#TeamWork']
    },
    {
      id: '4',
      content: 'Client spotlight: Amazing results from our recent social media campaign. 📈 Engagement up 300%!',
      platform: 'Facebook',
      scheduledTime: '2024-09-07 18:00',
      status: 'published',
      hashtags: ['#ClientSuccess', '#SocialMedia', '#Results']
    }
  ]);

  const [analytics] = useState<Analytics[]>([
    {
      platform: 'Instagram',
      followers: 12500,
      engagement: 4.2,
      reach: 45000,
      posts: 28,
      growth: 8.5
    },
    {
      platform: 'Facebook',
      followers: 8900,
      engagement: 3.1,
      reach: 32000,
      posts: 22,
      growth: 5.2
    },
    {
      platform: 'Twitter',
      followers: 6700,
      engagement: 2.8,
      reach: 18000,
      posts: 35,
      growth: 12.1
    },
    {
      platform: 'LinkedIn',
      followers: 4200,
      engagement: 5.7,
      reach: 15000,
      posts: 16,
      growth: 15.3
    }
  ]);

  const getPlatformColor = (platform: string) => {
    switch (platform.toLowerCase()) {
      case 'instagram': return 'bg-pink-100 text-pink-800';
      case 'facebook': return 'bg-blue-100 text-blue-800';
      case 'twitter': return 'bg-sky-100 text-sky-800';
      case 'linkedin': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled': return 'bg-yellow-100 text-yellow-800';
      case 'publishing': return 'bg-blue-100 text-blue-800';
      case 'published': return 'bg-green-100 text-green-800';
      case 'failed': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const totalFollowers = analytics.reduce((sum, a) => sum + a.followers, 0);
  const avgEngagement = analytics.reduce((sum, a) => sum + a.engagement, 0) / analytics.length;
  const totalReach = analytics.reduce((sum, a) => sum + a.reach, 0);
  const totalPosts = analytics.reduce((sum, a) => sum + a.posts, 0);

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Social Media</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Manage your social media queue and track performance</p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
            <button
              onClick={() => setActiveTab('queue')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'queue'
                  ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              Queue
            </button>
            <button
              onClick={() => setActiveTab('analytics')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'analytics'
                  ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              Analytics
            </button>
          </div>
          <button className="bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors">
            <Calendar className="w-4 h-4" />
            <span>Schedule Post</span>
          </button>
        </div>
      </div>

      {activeTab === 'queue' && (
        <>
          {/* Queue Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm">
              <div className="flex items-center space-x-3">
                <div className="bg-blue-100 dark:bg-blue-900 p-3 rounded-lg">
                  <Calendar className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Scheduled</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{queuedPosts.filter(p => p.status === 'scheduled').length}</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm">
              <div className="flex items-center space-x-3">
                <div className="bg-green-100 dark:bg-green-900 p-3 rounded-lg">
                  <Share className="w-6 h-6 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Published</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{queuedPosts.filter(p => p.status === 'published').length}</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm">
              <div className="flex items-center space-x-3">
                <div className="bg-yellow-100 dark:bg-yellow-900 p-3 rounded-lg">
                  <Clock className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Publishing</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{queuedPosts.filter(p => p.status === 'publishing').length}</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm">
              <div className="flex items-center space-x-3">
                <div className="bg-purple-100 dark:bg-purple-900 p-3 rounded-lg">
                  <BarChart3 className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Total Posts</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{queuedPosts.length}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Queue List */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Post Queue</h2>
            </div>
            
            <div className="divide-y divide-gray-200 dark:divide-gray-700">
              {queuedPosts.map((post) => (
                <div key={post.id} className="p-6 hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors">
                  <div className="flex items-start space-x-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2 mb-2">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getPlatformColor(post.platform)}`}>
                          {post.platform}
                        </span>
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(post.status)}`}>
                          {post.status}
                        </span>
                      </div>
                      
                      <p className="text-gray-900 dark:text-white mb-2">
                        {post.content}
                      </p>
                      
                      <div className="flex items-center space-x-4 text-sm text-gray-500 dark:text-gray-400">
                        <div className="flex items-center space-x-1">
                          <Clock className="w-4 h-4" />
                          <span>{post.scheduledTime}</span>
                        </div>
                        {post.media && (
                          <div className="flex items-center space-x-1">
                            <span>📷 {post.media}</span>
                          </div>
                        )}
                      </div>
                      
                      <div className="flex flex-wrap gap-1 mt-2">
                        {post.hashtags.map((tag, index) => (
                          <span key={index} className="text-xs text-blue-600 dark:text-blue-400">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {activeTab === 'analytics' && (
        <>
          {/* Analytics Overview */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm">
              <div className="flex items-center space-x-3">
                <div className="bg-blue-100 dark:bg-blue-900 p-3 rounded-lg">
                  <Users className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Total Followers</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{totalFollowers.toLocaleString()}</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm">
              <div className="flex items-center space-x-3">
                <div className="bg-green-100 dark:bg-green-900 p-3 rounded-lg">
                  <Heart className="w-6 h-6 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Avg Engagement</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{avgEngagement.toFixed(1)}%</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm">
              <div className="flex items-center space-x-3">
                <div className="bg-purple-100 dark:bg-purple-900 p-3 rounded-lg">
                  <TrendingUp className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Total Reach</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{totalReach.toLocaleString()}</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm">
              <div className="flex items-center space-x-3">
                <div className="bg-yellow-100 dark:bg-yellow-900 p-3 rounded-lg">
                  <BarChart3 className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Total Posts</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{totalPosts}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Platform Analytics */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Platform Performance</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 p-6">
              {analytics.map((platform) => (
                <div key={platform.platform} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                  <div className="flex items-center space-x-3 mb-4">
                    <h3 className="font-semibold text-gray-900 dark:text-white">{platform.platform}</h3>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600 dark:text-gray-400">Followers</span>
                      <span className="text-sm font-medium text-gray-900 dark:text-white">{platform.followers.toLocaleString()}</span>
                    </div>
                    
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600 dark:text-gray-400">Engagement</span>
                      <span className="text-sm font-medium text-gray-900 dark:text-white">{platform.engagement}%</span>
                    </div>
                    
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600 dark:text-gray-400">Reach</span>
                      <span className="text-sm font-medium text-gray-900 dark:text-white">{platform.reach.toLocaleString()}</span>
                    </div>
                    
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600 dark:text-gray-400">Posts</span>
                      <span className="text-sm font-medium text-gray-900 dark:text-white">{platform.posts}</span>
                    </div>
                    
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600 dark:text-gray-400">Growth</span>
                      <span className="text-sm font-medium text-green-600">+{platform.growth}%</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default SocialPage;