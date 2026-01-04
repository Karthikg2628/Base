const express = require('express');
const router = express.Router();
const enquiryController = require('../controllers/enquiryController');
const { authenticate, optionalAuth, requireFeature } = require('../middleware/auth');

router.post('/', optionalAuth, requireFeature('ENABLE_ENQUIRY'), enquiryController.submitEnquiry);
router.post('/callback', requireFeature('ENABLE_CALLBACK'), enquiryController.requestCallback);
router.post('/notify', requireFeature('ENABLE_NOTIFY_ME'), enquiryController.subscribeNotify);
router.get('/my-enquiries', authenticate, enquiryController.getUserEnquiries);

module.exports = router;
