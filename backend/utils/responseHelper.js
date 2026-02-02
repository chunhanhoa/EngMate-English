

/**
 * 
 * @param {Object} res 
 * @param {Object} error 
 */
const sendError = (res, error) => {
  console.error('Error:', error);
  
  const statusCode = error.statusCode || 500;
  const message = error.message || 'Lỗi server nội bộ';
  
  if (error.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      status: 400,
      message: 'Dữ liệu không hợp lệ',
      debug: error.message
    });
  }

  if (error.name === 'CastError') {
    return res.status(400).json({
      success: false,
      status: 400,
      message: 'ID không hợp lệ'
    });
  }

  if (error.code === 11000) {
    return res.status(400).json({
      success: false,
      status: 400,
      message: 'Dữ liệu đã tồn tại'
    });
  }

  return res.status(statusCode).json({
    success: false,
    status: statusCode,
    message: message
  });
};

/**
 * 
 * @param {Object} res 
 * @param {Object} data 
 * @param {Number} statusCode 
 */
const sendSuccess = (res, data, statusCode = 200) => {
  return res.status(statusCode).json(data); 
};

module.exports = {
  sendError,
  sendSuccess
};
