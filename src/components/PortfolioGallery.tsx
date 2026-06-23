/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  FolderHeart, Star, Heart, MessageSquare, ThumbsUp, X, 
  ChevronsRight, Eye, Grid3X3, Image as ImageIcon
} from 'lucide-react';
import { Artwork, Tutor } from '../types';

interface PortfolioGalleryProps {
  artworks: Artwork[];
  onToggleLike: (artworkId: string, userKey: string) => void;
  onAddComment: (artworkId: string, authorName: string, authorRole: 'tutor' | 'admin' | 'student', content: string, isPrivate: boolean) => void;
  currentUser: Tutor | null;
}

export default function PortfolioGallery({
  artworks,
  onToggleLike,
  onAddComment,
  currentUser
}: PortfolioGalleryProps) {

  const [activeCategory, setActiveCategory] = useState<'สถาปัตย์' | 'ออกแบบภายใน' | 'นิเทศศิลป์' | 'แฟชั่น' | 'ดิจิตอลอ๊าท' | 'ดรออิ้ง' | null>(null);
  const [activeSubCategory, setActiveSubCategory] = useState<string | null>(null);
  const [selectedArtwork, setSelectedArtwork] = useState<Artwork | null>(null);
  const [commentInput, setCommentInput] = useState('');

  // Main Categories List
  const mainCategories = ['สถาปัตย์', 'ออกแบบภายใน', 'นิเทศศิลป์', 'แฟชั่น', 'ดิจิตอลอ๊าท', 'ดรออิ้ง'] as const;

  // Sub-categories Map
  const subCategoryMap: { [key: string]: string[] } = {
    'สถาปัตย์': ['Perspective', 'Delineation', 'Sketch Design', 'Diagram Design', 'สถาปัตย์อื่นๆ'],
    'ออกแบบภายใน': ['ห้องนอน', 'ห้องนั่งเล่น', 'ร้านอาหาร', 'ร้านค้า', 'ออกแบบภายในอื่นๆ'],
    'นิเทศศิลป์': ['การลดทอนภาพ', 'Typo', 'Poster', 'Illustration', 'Branding', 'นิเทศศิลป์อื่นๆ'],
    'แฟชั่น': ['แฟชั่น 1', 'แฟชั่น 2', 'แฟชั่นอื่นๆ'],
    'ดิจิตอลอ๊าท': ['Character Design', 'Illustration', 'Digital Painting', 'ดิจิตอลอ๊าทอื่นๆ'],
    'ดรออิ้ง': ['หุ่นเรขาคณิต', 'วัตถุผิวด้าน', 'วัตถุผิวกึ่งด้านกึ่งมัน', 'วัตถุผิวมันวาว', 'วัตถุโปร่งใส', 'วันถุอื่นๆ', 'ผ้าและกระดาษ', 'มือ', 'ใบหน้าคน', 'ดรออิ้งอื่นๆ']
  };

  // Get count of artworks in each subcategory globally
  const getSubCount = (cat: string, sub: string) => {
    return artworks.filter(art => art.category === cat && art.subCategory === sub).length;
  };

  const getCatCount = (cat: string) => {
    return artworks.filter(art => art.category === cat).length;
  };

  // Identify who the display name is for like/comment interactions
  const currentVisitorName = currentUser ? currentUser.nickname : 'ผู้ชมทั่วไป';
  const currentVisitorRole = currentUser ? currentUser.role : 'student';

  const handleLikeToggle = (artId: string) => {
    onToggleLike(artId, currentVisitorName);
    
    // Refresh modal local state if open
    if (selectedArtwork && selectedArtwork.id === artId) {
      const isLiked = selectedArtwork.likes.includes(currentVisitorName);
      const newLikes = isLiked 
        ? selectedArtwork.likes.filter(n => n !== currentVisitorName)
        : [...selectedArtwork.likes, currentVisitorName];
        
      setSelectedArtwork({
        ...selectedArtwork,
        likes: newLikes
      });
    }
  };

  const handlePostCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedArtwork || !commentInput.trim()) return;

    onAddComment(
      selectedArtwork.id,
      currentVisitorName,
      currentVisitorRole,
      commentInput,
      false // PUBLIC comments in general gallery folder! "ใต้รูปมีช่องให้กด Like และคอมเม้น ได้จากสมาชิกทุกคน"
    );

    // Refresh modal local state
    const updated = artworks.find(a => a.id === selectedArtwork.id);
    if (updated) {
      setSelectedArtwork({
        ...selectedArtwork,
        comments: [...selectedArtwork.comments, {
          id: Math.random().toString(),
          authorName: currentVisitorName,
          authorRole: currentVisitorRole,
          content: commentInput,
          createdAt: new Date().toISOString(),
          isPrivate: false
        }]
      });
    }

    setCommentInput('');
  };

  // Determine filtered list based on navigation
  const visibleArtworks = artworks.filter(art => {
    if (activeCategory && art.category !== activeCategory) return false;
    if (activeSubCategory && art.subCategory !== activeSubCategory) return false;
    return true;
  });

  return (
    <div className="space-y-6" id="portfolio-gallery-container">
      
      {/* ================= PUBLIC FOLDER NAVIGATION HOOD ================= */}
      <div className="bg-white border border-brand-border rounded-none p-6 space-y-6 shadow-xs">
        
        {/* Navigation Breadcrumb & Back track */}
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 border-b border-brand-border pb-4">
          <div>
            <h2 className="text-lg font-bold text-brand-dark font-display tracking-tight flex items-center gap-2">
              <FolderHeart className="w-4.5 h-4.5 text-brand-gold" />
              แกลเลอรีแฟ้มสะสมผลงานจำลอง (Public Portfolio Folders)
            </h2>
            <p className="text-xs text-zinc-500 font-sans mt-0.5">
              เจาะลึกชิ้นงานตัวอย่างแต่ละแขนงงาน ค้นหาไอเดียลายเส้น คลื่นสี และวิพากษ์แนะแนวร่วมกันอย่างเปิดกว้าง
            </p>
          </div>

          <div className="flex gap-2">
            {(activeCategory || activeSubCategory) && (
              <button
                onClick={() => {
                  setActiveCategory(null);
                  setActiveSubCategory(null);
                }}
                className="px-4 py-2 bg-brand-dark text-white rounded-none text-xs font-bold uppercase tracking-wider font-display hover:bg-brand-gold transition-colors"
                id="reset-gallery-filter-button"
              >
                ดูรวมทุกหมวดวิชา ({artworks.length})
              </button>
            )}
          </div>
        </div>

        {/* Categories grid when none selected */}
        {!activeCategory ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6" id="unselected-category-grid">
            {mainCategories.map(cat => {
              const count = getCatCount(cat);
              return (
                <div 
                  key={cat}
                  onClick={() => {
                    setActiveCategory(cat);
                    setActiveSubCategory(null);
                  }}
                  className="group bg-[#FCFBF9] border border-brand-border hover:border-brand-gold rounded-none p-5 cursor-pointer hover:bg-brand-sand transition-sleek space-y-4"
                  id={`cat-card-${cat}`}
                >
                  <div className="flex justify-between items-center">
                    <span className="w-10 h-10 rounded-none bg-brand-dark text-white flex items-center justify-center font-bold font-display shadow-xs text-xs">
                      {cat[0]}
                    </span>
                    <span className="text-[10px] uppercase font-mono tracking-widest font-extrabold px-2.5 py-0.5 bg-brand-gold text-white shadow-xs">
                      {count} WORKS
                    </span>
                  </div>

                  <div className="space-y-1">
                    <h3 className="font-bold text-brand-dark font-display text-sm">{cat}</h3>
                    <p className="text-xs text-zinc-500 font-sans">
                      ดูหัวข้อผลงานสะสมด้าน {cat} ทั้งลายเส้น แสงเงา มุมมอง และโครงสร้างโจทย์จำลอง
                    </p>
                  </div>

                  <div className="pt-2 flex items-center gap-1.5 text-xs font-bold uppercase font-display tracking-wider text-brand-dark group-hover:text-brand-gold transition-colors">
                    <span>เปิดแฟ้มผลงานย่อย</span>
                    <ChevronsRight className="w-4 h-4 translate-x-0 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Sub-category directory selectors when main category selected */
          <div className="space-y-4" id="selected-category-view">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold text-stone-500 font-sans">กลุ่มรายวิชาหลัก:</span>
              <span className="px-3 py-1 bg-stone-900 text-white rounded-lg text-xs font-bold font-sans">
                {activeCategory}
              </span>
              <span className="text-xs text-stone-400">/ เลือกหัวข้อเป้าหมาย :</span>
            </div>

            <div className="flex flex-wrap gap-2 pt-1 border-b border-stone-100 pb-4" id="subcategory-pills">
              <button
                onClick={() => setActiveSubCategory(null)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  activeSubCategory === null
                    ? 'bg-amber-100 text-amber-900 border border-amber-300'
                    : 'bg-stone-50 text-stone-600 border border-stone-200 hover:bg-stone-100'
                }`}
              >
                ดูทั้งหมดในวิชา ({getCatCount(activeCategory)})
              </button>
              
              {subCategoryMap[activeCategory].map(sub => {
                const subCount = getSubCount(activeCategory, sub);
                return (
                  <button
                    key={sub}
                    onClick={() => setActiveSubCategory(sub)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                      activeSubCategory === sub
                        ? 'bg-amber-100 text-amber-900 border border-amber-300'
                        : 'bg-stone-50 hover:bg-stone-100 text-stone-700 border border-stone-200'
                    }`}
                    id={`sub-pill-${sub}`}
                  >
                    <span>{sub}</span>
                    <span className="px-1 rounded bg-stone-250 text-[10px] font-mono text-stone-650 font-black">
                      {subCount}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Gallery Artworks Grid */}
        {activeCategory && (
          <div className="space-y-4" id="gallery-grid-section">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold text-stone-850 font-sans flex items-center gap-1">
                <ImageIcon className="w-4 h-4 text-stone-650" />
                แสดงผลงานตามตัวกรองคัดเลือก ({visibleArtworks.length} รายการ)
              </h3>
            </div>

            {visibleArtworks.length === 0 ? (
              <div className="text-center py-16 text-stone-400 italic">
                ยังไม่มีข้อมูลตัวอย่างผลงานอัพโหลดในแฟ้มสากลหัวข้อย่อยนี้
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {visibleArtworks.map(art => {
                  const hasLiked = art.likes.includes(currentVisitorName);
                  return (
                    <div 
                      key={art.id} 
                      className="group bg-white border border-stone-200 hover:border-stone-800 rounded-xl overflow-hidden cursor-pointer shadow-xs hover:shadow-md transition-all relative flex flex-col justify-between"
                      id={`gallery-item-${art.id}`}
                      onClick={() => setSelectedArtwork(art)}
                    >
                      {/* Image Frame */}
                      <div className="relative aspect-[4/3] bg-stone-100 overflow-hidden">
                        <img 
                          src={art.imageUrl} 
                          alt={art.subCategory} 
                          className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <span className="text-[10px] py-1 px-3 bg-[#111]/85 text-white rounded-full font-bold shadow-md flex items-center gap-1 font-sans">
                            <Eye className="w-3.5 h-3.5" /> 
                            ขยายวิพากษ์ภาพ
                          </span>
                        </div>
                        <div className="absolute top-2 left-2 flex flex-col gap-1">
                          <span className="px-2 py-0.5 bg-[#111]/70 backdrop-blur-xs text-white rounded font-mono text-[9px] font-bold">
                            {art.category}
                          </span>
                          <span className="px-2 py-0.5 bg-yellow-600/80 text-white rounded font-bold text-[9px] font-sans">
                            {art.subCategory}
                          </span>
                        </div>
                      </div>

                      {/* Info & Bottom row interactions */}
                      <div className="p-3 bg-stone-50 border-t border-stone-150 flex flex-col space-y-1.5 flex-1 justify-between">
                        <div className="space-y-0.5">
                          <div className="font-extrabold text-xs text-stone-900 font-sans tracking-tight">
                            {art.subCategory}
                          </div>
                          <p className="text-[10px] text-stone-500 font-mono">
                            โดย: <span className="font-bold underline">{art.studentNickname}</span>
                          </p>
                        </div>

                        {/* Likes and Comments Counters and Buttons */}
                        <div className="flex justify-between items-center pt-2 border-t border-stone-150">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleLikeToggle(art.id);
                            }}
                            className={`flex items-center gap-1 text-[11px] font-bold py-1 px-2.5 rounded-lg border transition-all focus:outline-none ${
                              hasLiked 
                                ? 'bg-red-50 text-red-700 border-red-300 shadow-xs' 
                                : 'bg-white hover:bg-stone-100 border-stone-200 text-stone-500'
                            }`}
                          >
                            <Heart className={`w-3.5 h-3.5 ${hasLiked ? 'fill-red-650 text-red-650' : 'text-stone-400'}`} />
                            <span>{art.likes.length} ถูกใจ</span>
                          </button>

                          <div className="flex items-center gap-1 text-[11px] text-stone-500 bg-white px-2 py-1 border border-stone-200 rounded-lg">
                            <MessageSquare className="w-3.5 h-3.5 text-stone-400" />
                            <span className="font-bold">{art.comments.length}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

      </div>

      {/* ================= PUBLIC ARTWORK LIGHTBOX MODAL WITH FREEFORMS REVIEWS ================= */}
      {selectedArtwork && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-xs z-50 flex items-center justify-center p-4" id="gallery-lightbox">
          <div className="bg-[#FAF9F5] border border-stone-250 rounded-2xl max-w-5xl w-full max-h-[92vh] overflow-hidden shadow-2xl flex flex-col md:flex-row animate-fade-in">
            
            {/* Left Box: Huge image presentation */}
            <div className="md:w-3/5 bg-stone-950 flex items-center justify-center p-4 relative min-h-[300px]">
              <img 
                src={selectedArtwork.imageUrl} 
                alt={selectedArtwork.subCategory} 
                className="max-h-[82vh] max-w-full object-contain"
                referrerPolicy="no-referrer"
              />
              <div className="absolute top-4 left-4 flex gap-1.5 flex-col pl-2 pt-2">
                <span className="px-2.5 py-0.5 bg-black/60 backdrop-blur-xs text-stone-200 rounded font-bold text-[10px] uppercase font-mono tracking-wider">
                  หลักสูตร: {selectedArtwork.category}
                </span>
                <span className="px-2.5 py-0.5 bg-amber-500 text-white rounded font-bold text-[10px] font-sans">
                  หัวข้อระบุ: {selectedArtwork.subCategory}
                </span>
              </div>
            </div>

            {/* Right Box: Interaction thread and reviews list */}
            <div className="md:w-2/5 p-6 flex flex-col justify-between overflow-y-auto max-h-[82vh] md:max-h-none bg-white border-l border-stone-150">
              <div className="space-y-4 flex-1 overflow-y-auto pr-1">
                <div className="flex justify-between items-start border-b border-stone-100 pb-4">
                  <div className="space-y-0.5">
                    <h4 className="font-extrabold text-base text-stone-900 font-sans tracking-tight">กระดานคุยชิ้นงานจำลอง</h4>
                    <p className="text-[11px] text-stone-500 font-sans">
                      ผลงานของ <strong>{selectedArtwork.studentNickname}</strong> • สังเกตและเขียนอธิบายวิจัยชิ้นงาน
                    </p>
                  </div>
                  <button onClick={() => setSelectedArtwork(null)} className="p-1 rounded-full hover:bg-stone-100 text-stone-500 focus:outline-none">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Quick status bar */}
                <div className="flex gap-4 items-center bg-[#FCFBF8] p-3 rounded-xl border border-stone-200 text-xs text-stone-650">
                  <button 
                    onClick={() => handleLikeToggle(selectedArtwork.id)}
                    className="flex items-center gap-1 text-stone-900 font-black hover:underline"
                  >
                    <ThumbsUp className="w-4 h-4 text-amber-700" />
                    <span>{selectedArtwork.likes.length} คนชอบผลงานนี้</span>
                  </button>
                </div>

                {/* Comments listings */}
                <div className="space-y-3 pt-1">
                  <div className="text-[10px] font-bold text-stone-400 uppercase tracking-widest font-mono">
                    บันทึกรายงานความเห็นร่วมกันทั้งหมด ({selectedArtwork.comments.length})
                  </div>

                  {selectedArtwork.comments.length === 0 ? (
                    <p className="text-xs text-stone-400 italic text-center py-6">
                      ยังไม่มีผู้ใช้ตั้งกระทู้คำติชมชิ้นงานนี้ เขียนเป็นความเห็นคนแรกข้างล่างได้เลย
                    </p>
                  ) : (
                    selectedArtwork.comments.map((comment) => (
                      <div 
                        key={comment.id} 
                        className={`p-3 rounded-xl border text-xs space-y-1 ${
                          comment.authorRole === 'admin' || comment.authorRole === 'tutor'
                            ? 'bg-[#FCFBF8] border-stone-200'
                            : 'bg-stone-50 border-stone-150'
                        }`}
                      >
                        <div className="flex justify-between items-center text-[10px]">
                          <span className="font-bold text-stone-900 flex items-center gap-1.5 font-sans">
                            {comment.authorName}
                            <span className="font-mono text-[9px] font-light bg-stone-200 text-stone-600 px-1 ml-0.5 rounded">
                              {comment.authorRole === 'admin' ? 'แอดมิน' : comment.authorRole === 'tutor' ? 'พี่ติวเตอร์' : 'นักเรียน'}
                            </span>
                          </span>
                          <span className="text-stone-400 font-mono text-[9px]">
                            {new Date(comment.createdAt).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <p className="text-stone-750 font-sans leading-relaxed whitespace-pre-line">{comment.content}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* public comment input form */}
              <form onSubmit={handlePostCommentSubmit} className="pt-4 border-t border-stone-100 space-y-2 mt-4 flex-shrink-0">
                <textarea
                  placeholder={`แสดงทัศนะในฐานะ "${currentVisitorName}"...`}
                  rows={2}
                  required
                  value={commentInput}
                  onChange={(e) => setCommentInput(e.target.value)}
                  className="w-full text-xs font-sans p-2.5 border border-stone-200 bg-stone-50 rounded-xl focus:outline-none focus:border-stone-500 focus:bg-white resize-none"
                />
                <div className="flex justify-between items-center">
                  <span className="text-[10px] text-stone-405 font-mono">
                    ผู้ใช้เปิดใช้งาน: {currentVisitorName}
                  </span>
                  <button
                    type="submit"
                    className="px-4 py-2 text-xs font-extrabold bg-stone-900 hover:bg-stone-850 text-white rounded-lg shadow-sm transition-all focus:none font-sans"
                  >
                    แชร์คำติชมร่วมกัน
                  </button>
                </div>
              </form>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
