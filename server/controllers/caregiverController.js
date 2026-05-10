const CaregiverLink = require('../models/CaregiverLink');
const User = require('../models/User');
const { calculateAdherenceScore } = require('../services/predictionEngine');

exports.linkPatient = async (req, res, next) => {
  try {
    const { patientEmail } = req.body;
    const patient = await User.findOne({ email: patientEmail, role: 'patient', isActive: true });
    if (!patient) return res.status(404).json({ success: false, message: 'Patient not found' });

    const existing = await CaregiverLink.findOne({
      caregiverId: req.user._id, patientId: patient._id, status: 'active'
    });
    if (existing) return res.status(400).json({ success: false, message: 'Already linked' });

    const link = await CaregiverLink.create({ caregiverId: req.user._id, patientId: patient._id });
    res.status(201).json({ success: true, link });
  } catch (error) { next(error); }
};

exports.getLinkedPatients = async (req, res, next) => {
  try {
    const links = await CaregiverLink.find({ caregiverId: req.user._id, status: 'active' })
      .populate('patientId', 'name email phone profilePhoto');

    const patients = [];
    for (const link of links) {
      const score = await calculateAdherenceScore(link.patientId._id);
      patients.push({ ...link.patientId.toObject(), linkId: link._id, ...score });
    }
    res.json({ success: true, patients });
  } catch (error) { next(error); }
};

exports.revokeLink = async (req, res, next) => {
  try {
    const link = await CaregiverLink.findOneAndUpdate(
      { _id: req.params.id, caregiverId: req.user._id },
      { status: 'revoked' }, { new: true }
    );
    if (!link) return res.status(404).json({ success: false, message: 'Link not found' });
    res.json({ success: true, message: 'Link revoked' });
  } catch (error) { next(error); }
};
