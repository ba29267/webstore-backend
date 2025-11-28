import Category from "../models/Category.js";
import Brand from "../models/Brand.js";
import Size from "../models/Size.js";
import Color from "../models/Color.js";
import Gender from "../models/Gender.js";

export const createCategory = async (req, res) => {
  try { const c = await Category.create(req.body); res.status(201).json(c); }
  catch (err) { res.status(500).json({ error: err.message }); }
};
export const listCategories = async (req, res) => {
  try { const list = await Category.findAll(); res.json(list); }
  catch (err) { res.status(500).json({ error: err.message }); }
};
// Repeat for Brand, Size, Color, Gender
export const createBrand = async (req, res) => {
  try { const b = await Brand.create(req.body); res.status(201).json(b); }
  catch (err) { res.status(500).json({ error: err.message }); }
};
export const listBrands = async (req, res) => {
  try { const list = await Brand.findAll(); res.json(list); }
  catch (err) { res.status(500).json({ error: err.message }); }
};
export const createSize = async (req, res) => {
  try { const s = await Size.create(req.body); res.status(201).json(s); }
  catch (err) { res.status(500).json({ error: err.message }); }
};
export const listSizes = async (req, res) => {
  try { const list = await Size.findAll(); res.json(list); }
  catch (err) { res.status(500).json({ error: err.message }); }
};
export const createColor = async (req, res) => {
  try { const c = await Color.create(req.body); res.status(201).json(c); }
  catch (err) { res.status(500).json({ error: err.message }); }
};
export const listColors = async (req, res) => {
  try { const list = await Color.findAll(); res.json(list); }
  catch (err) { res.status(500).json({ error: err.message }); }
};
export const createGender = async (req, res) => {
  try { const g = await Gender.create(req.body); res.status(201).json(g); }
  catch (err) { res.status(500).json({ error: err.message }); }
};
export const listGenders = async (req, res) => {
  try { const list = await Gender.findAll(); res.json(list); }
  catch (err) { res.status(500).json({ error: err.message }); }
};

const updateEntity = (Model) => async (req, res) => {
  const updated = await Model.update(req.body, { where: { id: req.params.id } });
  if (!updated[0]) return res.status(404).send("Not found");
  res.send("Updated");
};

const deleteEntity = (Model) => async (req, res) => {
  const deleted = await Model.destroy({ where: { id: req.params.id } });
  if (!deleted) return res.status(404).send("Not found");
  res.send("Deleted");
};

// export each one
export const updateCategory = updateEntity(Category);
export const updateBrand = updateEntity(Brand);
export const updateSize = updateEntity(Size);
export const updateColor = updateEntity(Color);
export const updateGender = updateEntity(Gender);

export const deleteCategory = deleteEntity(Category);
export const deleteBrand = deleteEntity(Brand);
export const deleteSize = deleteEntity(Size);
export const deleteColor = deleteEntity(Color);
export const deleteGender = deleteEntity(Gender);

