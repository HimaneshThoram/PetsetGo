import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ImageBackground,
  Share,
  Alert,
  TextInput,
  Modal,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import * as Linking from 'expo-linking';

interface Comment {
  id: string;
  postId: string;
  userId: string;
  username: string;
  content: string;
  timestamp: string;
}

interface Post {
  id: string;
  userId: string;
  username: string;
  content: string;
  timestamp: string;
  likes: number;
}

const MOCK_POSTS: Post[] = [
  {
    id: '1',
    userId: 'user1',
    username: 'Sarah Johnson',
    content: 'Just rescued a beautiful golden retriever from the street. Looking for a foster home!',
    timestamp: '2 hours ago',
    likes: 24,
  },
  {
    id: '2',
    userId: 'user2',
    username: 'Mike Chen',
    content: 'Thanks to everyone who helped locate the injured cat yesterday. He is now safe and receiving treatment.',
    timestamp: '5 hours ago',
    likes: 45,
  },
  {
    id: '3',
    userId: 'user3',
    username: 'Emma Davis',
    content: 'Organized a feeding drive this Sunday at Central Park. All volunteers welcome!',
    timestamp: '1 day ago',
    likes: 67,
  },
];

export default function CommunityScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [posts, setPosts] = useState(MOCK_POSTS);
  const [likedPosts, setLikedPosts] = useState(new Set<string>());
  const [showShareMenu, setShowShareMenu] = useState<string | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [showComments, setShowComments] = useState<string | null>(null);
  const [newComment, setNewComment] = useState('');
  const [showCreatePostModal, setShowCreatePostModal] = useState(false);
  const [newPostContent, setNewPostContent] = useState('');

  const toggleLike = (postId: string) => {
    setLikedPosts((prev) => {
      const newLiked = new Set(prev);
      if (newLiked.has(postId)) {
        newLiked.delete(postId);
      } else {
        newLiked.add(postId);
      }
      return newLiked;
    });
  };

  const createPost = () => {
    if (!newPostContent.trim()) {
      Alert.alert('Empty Post', 'Please write something');
      return;
    }

    if (!user) {
      Alert.alert('Login Required', 'Please login to create a post');
      return;
    }

    const newPost: Post = {
      id: Date.now().toString(),
      userId: user.uid,
      username: user.email?.split('@')[0] || 'Anonymous',
      content: newPostContent.trim(),
      timestamp: 'Just now',
      likes: 0,
    };

    setPosts([newPost, ...posts]);
    setNewPostContent('');
    setShowCreatePostModal(false);
    Alert.alert('Success', 'Post created successfully!');
  };

  const deletePost = (postId: string, postUserId: string) => {
    if (!user) {
      Alert.alert('Error', 'You must be logged in');
      return;
    }

    if (user.uid !== postUserId) {
      Alert.alert('Permission Denied', 'You can only delete your own posts');
      return;
    }

    Alert.alert(
      'Delete Post',
      'Are you sure you want to delete this post? All comments will also be deleted.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            setPosts(posts.filter((p) => p.id !== postId));
            setComments(comments.filter((c) => c.postId !== postId));
            Alert.alert('Deleted', 'Post deleted successfully');
          },
        },
      ]
    );
  };

  const handleShare = async (post: Post) => {
    const shareMessage = `Check out this post by ${post.username}:\n\n"${post.content}"\n\n#AnimalRescue #PetResq`;
    
    try {
      const result = await Share.share({
        message: shareMessage,
        title: 'Share Animal Rescue Post',
      });

      if (result.action === Share.sharedAction) {
        console.log('Post shared successfully');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to share post');
    }
  };

  const shareToWhatsApp = (post: Post) => {
    const message = encodeURIComponent(`*${post.username}* shared:\n\n${post.content}\n\n#AnimalRescue #PetResq`);
    const url = `whatsapp://send?text=${message}`;
    
    Linking.canOpenURL(url)
      .then((supported) => {
        if (supported) {
          return Linking.openURL(url);
        } else {
          Alert.alert('WhatsApp not installed', 'Please install WhatsApp to share');
        }
      })
      .catch(() => Alert.alert('Error', 'Failed to open WhatsApp'));
    
    setShowShareMenu(null);
  };

  const shareToTwitter = (post: Post) => {
    const text = encodeURIComponent(`${post.content}\n\n#AnimalRescue #PetResq`);
    const url = `https://twitter.com/intent/tweet?text=${text}`;
    
    Linking.openURL(url).catch(() => Alert.alert('Error', 'Failed to open Twitter'));
    setShowShareMenu(null);
  };

  const shareToFacebook = (post: Post) => {
    handleShare(post);
    setShowShareMenu(null);
  };

  const shareToInstagram = (post: Post) => {
    const url = 'instagram://';
    
    Linking.canOpenURL(url)
      .then((supported) => {
        if (supported) {
          Alert.alert(
            'Share to Instagram',
            'Instagram sharing requires Stories API. The post content has been copied to your clipboard. Open Instagram and paste it in your story!',
            [{ text: 'OK' }]
          );
        } else {
          Alert.alert('Instagram not installed', 'Please install Instagram to share');
        }
      })
      .catch(() => Alert.alert('Error', 'Failed to open Instagram'));
    
    setShowShareMenu(null);
  };

  const addComment = (postId: string) => {
    if (!newComment.trim()) {
      Alert.alert('Empty Comment', 'Please write something');
      return;
    }

    if (!user) {
      Alert.alert('Login Required', 'Please login to comment');
      return;
    }

    const comment: Comment = {
      id: Date.now().toString(),
      postId,
      userId: user.uid,
      username: user.email?.split('@')[0] || 'Anonymous',
      content: newComment.trim(),
      timestamp: 'Just now',
    };

    setComments([...comments, comment]);
    setNewComment('');
  };

  const deleteComment = (commentId: string, commentUserId: string) => {
    if (!user) {
      Alert.alert('Error', 'You must be logged in');
      return;
    }

    if (user.uid !== commentUserId) {
      Alert.alert('Permission Denied', 'You can only delete your own comments');
      return;
    }

    Alert.alert(
      'Delete Comment',
      'Are you sure you want to delete this comment?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            setComments(comments.filter((c) => c.id !== commentId));
          },
        },
      ]
    );
  };

  const getPostComments = (postId: string) => {
    return comments.filter((c) => c.postId === postId);
  };

  const renderComment = (comment: Comment) => (
    <View key={comment.id} style={styles.commentItem}>
      <View style={styles.commentHeader}>
        <View style={styles.commentAvatar}>
          <Ionicons name="person" size={16} color="#5B7C99" />
        </View>
        <View style={styles.commentContent}>
          <View style={styles.commentHeaderRow}>
            <Text style={styles.commentUsername}>{comment.username}</Text>
            <Text style={styles.commentTimestamp}>{comment.timestamp}</Text>
          </View>
          <Text style={styles.commentText}>{comment.content}</Text>
        </View>
        {user?.uid === comment.userId && (
          <TouchableOpacity
            style={styles.deleteCommentButton}
            onPress={() => deleteComment(comment.id, comment.userId)}
          >
            <Ionicons name="trash-outline" size={18} color="#FF6B6B" />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  const renderPost = ({ item }: { item: Post }) => {
    const postComments = getPostComments(item.id);
    const isCommentsOpen = showComments === item.id;
    const isOwnPost = user?.uid === item.userId;

    return (
      <View style={styles.postCard}>
        <View style={styles.postHeader}>
          <View style={styles.userInfo}>
            <View style={styles.avatar}>
              <Ionicons name="person" size={20} color="#5B7C99" />
            </View>
            <View>
              <Text style={styles.username}>{item.username}</Text>
              <Text style={styles.timestamp}>{item.timestamp}</Text>
            </View>
          </View>
          <View style={styles.postHeaderActions}>
            {isOwnPost && (
              <TouchableOpacity
                style={styles.deletePostButton}
                onPress={() => deletePost(item.id, item.userId)}
              >
                <Ionicons name="trash-outline" size={20} color="#FF6B6B" />
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={styles.shareIconButton}
              onPress={() => setShowShareMenu(showShareMenu === item.id ? null : item.id)}
            >
              <Ionicons name="share-social" size={20} color="#5B7C99" />
            </TouchableOpacity>
          </View>
        </View>

        <Text style={styles.postContent}>{item.content}</Text>

        <View style={styles.postFooter}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => toggleLike(item.id)}
          >
            <Ionicons
              name={likedPosts.has(item.id) ? 'heart' : 'heart-outline'}
              size={24}
              color={likedPosts.has(item.id) ? '#FF6B6B' : '#666'}
            />
            <Text style={styles.actionText}>
              {likedPosts.has(item.id) ? 'Liked' : 'Like'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => setShowComments(isCommentsOpen ? null : item.id)}
          >
            <Ionicons name="chatbubble-outline" size={24} color="#666" />
            <Text style={styles.actionText}>
              Comment {postComments.length > 0 ? `(${postComments.length})` : ''}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => handleShare(item)}
          >
            <Ionicons name="share-outline" size={24} color="#666" />
            <Text style={styles.actionText}>Share</Text>
          </TouchableOpacity>
        </View>

        {/* Share Menu */}
        {showShareMenu === item.id && (
          <View style={styles.shareMenu}>
            <Text style={styles.shareMenuTitle}>Share to:</Text>
            <View style={styles.shareButtonsRow}>
              <TouchableOpacity
                style={[styles.socialButton, { backgroundColor: '#25D366' }]}
                onPress={() => shareToWhatsApp(item)}
              >
                <Ionicons name="logo-whatsapp" size={24} color="#FFFFFF" />
                <Text style={styles.socialButtonText}>WhatsApp</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.socialButton, { backgroundColor: '#1DA1F2' }]}
                onPress={() => shareToTwitter(item)}
              >
                <Ionicons name="logo-twitter" size={24} color="#FFFFFF" />
                <Text style={styles.socialButtonText}>Twitter</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.socialButton, { backgroundColor: '#1877F2' }]}
                onPress={() => shareToFacebook(item)}
              >
                <Ionicons name="logo-facebook" size={24} color="#FFFFFF" />
                <Text style={styles.socialButtonText}>Facebook</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.socialButton, { backgroundColor: '#E4405F' }]}
                onPress={() => shareToInstagram(item)}
              >
                <Ionicons name="logo-instagram" size={24} color="#FFFFFF" />
                <Text style={styles.socialButtonText}>Instagram</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={styles.moreOptionsButton}
              onPress={() => {
                handleShare(item);
                setShowShareMenu(null);
              }}
            >
              <Ionicons name="ellipsis-horizontal" size={20} color="#5B7C99" />
              <Text style={styles.moreOptionsText}>More Options</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Comments Section */}
        {isCommentsOpen && (
          <View style={styles.commentsSection}>
            <View style={styles.commentsDivider} />
            
            {postComments.length > 0 ? (
              <View style={styles.commentsList}>
                {postComments.map((comment) => renderComment(comment))}
              </View>
            ) : (
              <Text style={styles.noCommentsText}>No comments yet. Be the first to comment!</Text>
            )}

            <View style={styles.addCommentContainer}>
              <View style={styles.commentInputAvatar}>
                <Ionicons name="person" size={16} color="#5B7C99" />
              </View>
              <TextInput
                style={styles.commentInput}
                placeholder="Write a comment..."
                value={newComment}
                onChangeText={setNewComment}
                multiline
                placeholderTextColor="#999"
              />
              <TouchableOpacity
                style={styles.sendCommentButton}
                onPress={() => addComment(item.id)}
              >
                <Ionicons name="send" size={20} color="#5B7C99" />
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>
    );
  };

  return (
    <ImageBackground
      source={require('../assets/background-pattern.png')}
      style={styles.backgroundImage}
      resizeMode="repeat"
    >
      <View style={styles.overlay}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Community</Text>
          <TouchableOpacity
            style={styles.mapButton}
            onPress={() => router.push('/map')}
          >
            <Ionicons name="map" size={24} color="#5B7C99" />
          </TouchableOpacity>
        </View>
        
        <FlatList
          data={posts}
          renderItem={renderPost}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <TouchableOpacity
              style={styles.createPostButton}
              onPress={() => setShowCreatePostModal(true)}
            >
              <Ionicons name="add-circle" size={24} color="#5B7C99" />
              <Text style={styles.createPostButtonText}>Create a Post</Text>
            </TouchableOpacity>
          }
        />

        {/* Floating Action Button */}
        <TouchableOpacity
          style={styles.fab}
          onPress={() => setShowCreatePostModal(true)}
        >
          <Ionicons name="create" size={28} color="#FFFFFF" />
        </TouchableOpacity>

        {/* Create Post Modal */}
        <Modal
          visible={showCreatePostModal}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setShowCreatePostModal(false)}
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.modalContainer}
          >
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Create Post</Text>
                <TouchableOpacity
                  onPress={() => setShowCreatePostModal(false)}
                  style={styles.modalCloseButton}
                >
                  <Ionicons name="close" size={28} color="#333" />
                </TouchableOpacity>
              </View>

              <TextInput
                style={styles.modalInput}
                placeholder="What's on your mind? Share with the community..."
                value={newPostContent}
                onChangeText={setNewPostContent}
                multiline
                numberOfLines={8}
                textAlignVertical="top"
                placeholderTextColor="#999"
                autoFocus
              />

              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={styles.modalCancelButton}
                  onPress={() => {
                    setNewPostContent('');
                    setShowCreatePostModal(false);
                  }}
                >
                  <Text style={styles.modalCancelButtonText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.modalPostButton,
                    !newPostContent.trim() && styles.modalPostButtonDisabled,
                  ]}
                  onPress={createPost}
                  disabled={!newPostContent.trim()}
                >
                  <Text style={styles.modalPostButtonText}>Post</Text>
                </TouchableOpacity>
              </View>
            </View>
          </KeyboardAvoidingView>
        </Modal>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  backgroundImage: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(245, 245, 245, 0.25)',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: 'rgba(245, 245, 245, 0.95)',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  mapButton: {
    padding: 8,
  },
  listContainer: {
    padding: 16,
  },
  createPostButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  createPostButtonText: {
    marginLeft: 12,
    fontSize: 16,
    color: '#5B7C99',
    fontWeight: '500',
  },
  fab: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#5B7C99',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  postCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  postHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E8EEF2',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  username: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  timestamp: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  postHeaderActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  deletePostButton: {
    padding: 8,
    marginRight: 4,
  },
  shareIconButton: {
    padding: 8,
  },
  postContent: {
    fontSize: 15,
    color: '#444',
    lineHeight: 22,
    marginBottom: 12,
  },
  postFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 20,
  },
  actionText: {
    marginLeft: 6,
    fontSize: 14,
    color: '#666',
  },
  shareMenu: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  shareMenuTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  shareButtonsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -4,
  },
  socialButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    margin: 4,
    minWidth: '47%',
  },
  socialButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
    marginLeft: 8,
  },
  moreOptionsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    marginTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  moreOptionsText: {
    marginLeft: 8,
    fontSize: 14,
    color: '#5B7C99',
    fontWeight: '500',
  },
  commentsSection: {
    marginTop: 16,
  },
  commentsDivider: {
    height: 1,
    backgroundColor: '#F0F0F0',
    marginBottom: 12,
  },
  commentsList: {
    marginBottom: 12,
  },
  commentItem: {
    marginBottom: 12,
  },
  commentHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  commentAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#E8EEF2',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  commentContent: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    padding: 10,
  },
  commentHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  commentUsername: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  commentTimestamp: {
    fontSize: 11,
    color: '#999',
  },
  commentText: {
    fontSize: 14,
    color: '#444',
    lineHeight: 18,
  },
  deleteCommentButton: {
    padding: 8,
    marginLeft: 4,
  },
  noCommentsText: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    fontStyle: 'italic',
    marginVertical: 12,
  },
  addCommentContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  commentInputAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#E8EEF2',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  commentInput: {
    flex: 1,
    fontSize: 14,
    color: '#333',
    maxHeight: 80,
  },
  sendCommentButton: {
    padding: 8,
    marginLeft: 4,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  modalCloseButton: {
    padding: 4,
  },
  modalInput: {
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#333',
    minHeight: 150,
    marginBottom: 20,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  modalCancelButton: {
    flex: 1,
    paddingVertical: 14,
    marginRight: 8,
    borderRadius: 12,
    backgroundColor: '#F5F5F5',
    alignItems: 'center',
  },
  modalCancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  modalPostButton: {
    flex: 1,
    paddingVertical: 14,
    marginLeft: 8,
    borderRadius: 12,
    backgroundColor: '#5B7C99',
    alignItems: 'center',
  },
  modalPostButtonDisabled: {
    opacity: 0.5,
  },
  modalPostButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});