const { getPost, updatePost, deletePost } = require('./functions/administrator');

const processEvent = async (event) => {
    console.log("Admin Event Received:", JSON.stringify(event, null, 2));

    const { action, postId, data } = event;

    try {
        switch (action) {
            case 'get_post':
                return await getPost(postId);
            
            case 'update_post':
                return await updatePost(postId, data);
            
            case 'delete_post':
                return await deletePost(postId);
                
            default:
                throw new Error(`Unknown action: ${action}`);
        }
    } catch (error) {
        console.error("Admin Execution Error:", error);
        throw error;
    }
};

module.exports = { processEvent };