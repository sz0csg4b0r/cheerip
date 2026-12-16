'use strict';

const { Joi, idParam, pagination, optionalText } = require('./common');

const postBody = Joi.object({
  type: Joi.string().uppercase().valid('TEXT', 'IMAGE').required().label('típus'),
  text: optionalText(280, 'szöveg'),
  // PUT esetén: IMAGE típusnál a régi kép megtartható új fájl nélkül.
});

const createPost = { body: postBody };
const updatePost = { params: idParam, body: postBody };
const postId = { params: idParam };
const listQuery = { query: pagination };

const createComment = {
  params: idParam,
  body: Joi.object({
    text: Joi.string().trim().min(1).max(280).required().label('szöveg'),
  }),
};

const commentList = { params: idParam, query: pagination };

module.exports = { createPost, updatePost, postId, listQuery, createComment, commentList };
