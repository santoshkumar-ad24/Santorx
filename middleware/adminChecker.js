const jwt = require('jsonwebtoken');

const authMiddleware = ((req,res,next)=>{
    const token = req.cookies.Authtoken;
    const isApiRequest = req.originalUrl.startsWith('/cloud/') || req.xhr;

    if(!token) {
        if (isApiRequest) return res.status(401).json({ success: false, message: 'Please log in again.' });
        return res.redirect('/admin/login');
    }
    try {

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        req.adminID = decoded.id;
        next();
    }catch (err) {
    if (err.name === "TokenExpiredError") {
      res.clearCookie("Authtoken");
      if (isApiRequest) return res.status(401).json({ success: false, message: 'Your session has expired. Please log in again.' });
      return res.redirect('/admin/login?message=Session expired, please log in again');
    }
    if (isApiRequest) return res.status(401).json({ success: false, message: 'Authentication failed.' });
    return res.redirect('/admin/login');
  }


})

module.exports = authMiddleware;