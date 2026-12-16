'use strict';

const AppError = require('../utils/AppError');
const { publicUrlFor, removeFile, removeByUrl } = require('../utils/files');
const { runInTransaction } = require('../repositories/transaction');
const postRepository = require('../repositories/post.repository');
const commentRepository = require('../repositories/comment.repository');
const repostRepository = require('../repositories/repost.repository');

const imageRequired = () =>
  AppError.badRequest('Képes posthoz kép feltöltése kötelező.', [{ field: 'image', rule: 'required' }]);
const textRequired = () =>
  AppError.badRequest('Szöveges postnál a szöveg kötelező.', [{ field: 'text', rule: 'required' }]);

/**
 * Új post. TEXT: a szöveg kötelező (a feltöltött fájl figyelmen kívül marad).
 * IMAGE: a kép kötelező, a szöveg a képaláírás.
 */
async function create(viewer, { type, text }, file) {
  if (type === 'TEXT') {
    if (!text) throw textRequired();
    if (file) await removeFile(file.path);
  }
  if (type === 'IMAGE' && !file) throw imageRequired();

  const post = await postRepository.create({
    authorId: viewer.id,
    type,
    text,
    imageUrl: type === 'IMAGE' ? publicUrlFor(file.path) : null,
  });
  return postRepository.findDetailedById(post.id, { viewerId: viewer.id });
}

async function getById(id, viewer) {
  const post = await postRepository.findDetailedById(id, { viewerId: viewer?.id ?? null });
  if (!post) throw AppError.notFound('A post nem található.');
  return post;
}

/**
 * Módosítás, típusváltással is – tranzakcióban.
 * A régi képfájl csak sikeres commit után törlődik.
 */
async function update(viewer, id, { type, text }, file) {
  let oldImageToRemove = null;
  let unusedUpload = null;

  await runInTransaction(async (transaction) => {
    const post = await postRepository.findById(id, { transaction, lock: transaction.LOCK.UPDATE });
    if (!post) throw AppError.notFound('A post nem található.');
    if (post.authorId !== viewer.id) throw AppError.forbidden('Csak a szerző módosíthatja a postot.');

    let imageUrl;
    if (type === 'IMAGE') {
      if (file) imageUrl = publicUrlFor(file.path);
      else if (post.imageUrl) imageUrl = post.imageUrl; // a régi kép marad
      else throw imageRequired();
    } else {
      if (!text) throw textRequired();
      imageUrl = null;
      if (file) unusedUpload = file.path;
    }

    if (post.imageUrl && post.imageUrl !== imageUrl) oldImageToRemove = post.imageUrl;

    await postRepository.update(post, { type, text, imageUrl, editedAt: new Date() }, { transaction });
  });

  // Commit után: felesleges fájlok takarítása.
  await removeByUrl(oldImageToRemove);
  await removeFile(unusedUpload);

  return postRepository.findDetailedById(id, { viewerId: viewer.id });
}

/** Törlés kommentekkel, repostokkal (tranzakcióban), majd a képfájllal (commit után). */
async function remove(viewer, id) {
  let imageUrl = null;

  await runInTransaction(async (transaction) => {
    const post = await postRepository.findById(id, { transaction, lock: transaction.LOCK.UPDATE });
    if (!post) throw AppError.notFound('A post nem található.');
    if (post.authorId !== viewer.id) throw AppError.forbidden('Csak a szerző törölheti a postot.');

    imageUrl = post.imageUrl;
    // Az FK ON DELETE CASCADE is elvégezné, de így a szándék explicit.
    await commentRepository.destroyByPost(post.id, { transaction });
    await repostRepository.destroyByPost(post.id, { transaction });
    await postRepository.destroy(post, { transaction });
  });

  await removeByUrl(imageUrl);
}

module.exports = { create, getById, update, remove };
