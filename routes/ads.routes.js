const express = require('express');
const router = express.Router();

router.get('/banner728', (req, res) => {
    res.render('ads/banner728');
});

router.get('/banner468', (req, res) => {
    res.render('ads/banner468');
});

router.get('/banner320', (req, res) => {
    res.render('ads/banner320');
});


module.exports = router;