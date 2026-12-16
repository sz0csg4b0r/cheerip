'use strict';

const { Joi, id, idParam, pagination, optionalText } = require('./common');

const usernameParam = Joi.object({
  username: Joi.string().trim().min(1).max(30).required().label('felhasználónév'),
});

const profile = { params: usernameParam };
const userPosts = { params: usernameParam, query: pagination };
const follow = { params: idParam };

const search = {
  query: Joi.object({
    q: Joi.string().trim().max(50).allow('').empty('').label('keresőszó'),
    cityId: id.label('város'),
    schoolId: id.label('iskola'),
    companyId: id.label('munkahely'),
    interestId: id.label('érdeklődés'),
    limit: Joi.number().integer().min(1).max(50).default(20).label('limit'),
  }),
};

const dictionary = {
  params: Joi.object({
    type: Joi.string().valid('cities', 'schools', 'companies', 'interests').required().label('törzslista'),
  }),
  query: Joi.object({
    q: Joi.string().trim().max(50).allow('').empty('').label('keresőszó'),
    limit: Joi.number().integer().min(1).max(200).default(50).label('limit'),
  }),
};

/** Kiegészítés a tervhez: saját profil szerkesztése (PUT /api/me). */
const updateMe = {
  body: Joi.object({
    displayName: Joi.string().trim().min(1).max(50).required().label('megjelenített név'),
    bio: optionalText(300, 'bemutatkozás'),
    avatarUrl: Joi.string().trim().uri({ scheme: ['http', 'https'] }).max(255).allow('', null).empty('').default(null).label('avatar URL'),
    website: Joi.string().trim().uri({ scheme: ['http', 'https'] }).max(255).allow('', null).empty('').default(null).label('weboldal'),
    birthYear: Joi.number().integer().min(1900).max(new Date().getFullYear()).allow(null, '').empty('').default(null).label('születési év'),
    cityId: id.allow(null, '').empty('').default(null).label('város'),
    interestIds: Joi.array().items(id).max(20).unique().default([]).label('érdeklődési körök'),
  }),
};

module.exports = { profile, userPosts, follow, search, dictionary, updateMe };
