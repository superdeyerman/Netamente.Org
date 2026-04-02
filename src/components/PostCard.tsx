import * as React from 'react';
import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';
import { Heart, MessageCircle, Share2, MoreHorizontal } from 'lucide-react';
import { motion } from 'motion/react';

interface PostProps {
  post: {
    id: string;
    authorName: string;
    authorPhoto: string;
    content: string;
    createdAt: any;
    likesCount: number;
    commentsCount: number;
  };
}

export default function PostCard({ post }: any) {
  const date = post.createdAt?.toDate ? post.createdAt.toDate() : new Date(post.createdAt);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white border border-gray-100 rounded-2xl p-6 mb-4 hover:border-orange-200 transition-all shadow-sm"
    >
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center gap-3">
          <img
            src={post.authorPhoto}
            alt={post.authorName}
            className="w-10 h-10 rounded-full border-2 border-orange-50"
            referrerPolicy="no-referrer"
          />
          <div>
            <h3 className="font-bold text-gray-900 text-sm">{post.authorName}</h3>
            <p className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">
              {formatDistanceToNow(date, { addSuffix: true, locale: es })}
            </p>
          </div>
        </div>
        <button className="text-gray-300 hover:text-gray-600">
          <MoreHorizontal size={20} />
        </button>
      </div>

      <div className="mb-6">
        <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">{post.content}</p>
      </div>

      <div className="flex items-center gap-6 pt-4 border-t border-gray-50">
        <button className="flex items-center gap-2 text-gray-400 hover:text-red-500 transition-colors group">
          <Heart size={18} className="group-hover:fill-red-500" />
          <span className="text-xs font-bold">{post.likesCount || 0}</span>
        </button>
        <button className="flex items-center gap-2 text-gray-400 hover:text-orange-500 transition-colors">
          <MessageCircle size={18} />
          <span className="text-xs font-bold">{post.commentsCount || 0}</span>
        </button>
        <button className="flex items-center gap-2 text-gray-400 hover:text-blue-500 transition-colors ml-auto">
          <Share2 size={18} />
        </button>
      </div>
    </motion.div>
  );
}
