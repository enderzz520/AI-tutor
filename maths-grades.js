// How hard every level of every maths point is, put in order by hand. 1: the end of Year 1, 2: the end of Year 2, and so on. 4.5 and more: beyond what Year 3 is asked.
// Three rules use this table (fit, below): what is too easy is only for a child who cannot do it yet, what is far too hard is only for a child who does very well,
// and one level is never more than one year harder than the level before it (test/maths-grades.test.js). When a new kind of question comes in, look at the numbers of its point again.
const MATHS_GRADES = (() => {
  const EASY = 1, NEXT = 3.5, STRETCH = 4.5; // up to here too easy, from here like Year 4, from here a challenge
  const GRADES = {
    // numbers
    'mt_M5PPDJStGm': [1, 1.5, 2], 'mt_THl9GLxwoL': [1.5, 2, 2], 'mt_8gy7uxRlF6': [1.5, 2, 2], 'mt_aPBzD28_mT': [2, 2.5, 3], 'mt_VFsuftfvYM': [2, 2.5, 3], 'mt_ewmuMMPAzP': [2, 2.5, 3], 'mt_M2v1A9OEuM': [1.5, 2, 2], 'mt_U0waNfD8PB': [1.5, 1.5, 2], 'mt_AQcVRBddko': [1.5, 2, 2.5],
    'mt_19j_5AuuQI': [1.5, 1.5, 2], 'mt_F_zEAJ8VIo': [2, 2.5, 3], 'mt_9L3NQqgqRd': [1.5, 2, 2], 'mt_MHaiUd2FLA': [2, 2.5, 3], 'mt_own_nearest': [2, 2.5, 3], 'mt_QaYfeVL-0C': [2.5, 3, 3.5], 'mt_izien3ZX51': [2, 2.5, 3], 'mt_jY7uf0Cb7o': [2.5, 3, 3.5], 'mt_lC_Q5mSL_I': [2.5, 3, 3.5],
    'mt_JwP9QFv6gQ': [3.5, 4.5, 5], 'mt_QqG6IdmTSE': [3.5, 4.5, 5], 'mt_TqDq6jyOmL': [4.5, 5, 5],
    // patterns and sums
    'mt_W3VOAuFwVw': [1.5, 2, 3], 'mt_OkSJfrmFb_': [1.5, 2, 2], 'mt_aHAM29nidj': [2, 2.5, 3], 'mt_zQfWqImxva': [2, 2.5, 3], 'mt_ezc2m_0dzN': [1.5, 1.5, 2], 'mt_ehGS_uVSJv': [1.5, 2.5, 2.5], 'mt_3JgrHY221M': [1.5, 2.5, 2.5], 'mt_oIzycTBeE4': [1.5, 2, 3], 'mt_XuHmIn2xje': [1.5, 2.5, 3],
    'mt_VAWV_l7J0D': [1.5, 1.5, 2], 'mt_yTWxkzzoOZ': [1.5, 2, 2.5], 'mt_CDa5AVakLE': [3, 3.5, 4], 'mt_oDU_8zMZjp': [3, 3.5, 4],
    // times and shares
    'mt_PZ909yPrEC': [1.5, 1.5, 2], 'mt_gtTl3R5buH': [1.5, 2, 2.5], 'mt_iNdrM2-oJf': [1.5, 2, 2.5], 'mt_Zdv-b-iW5K': [1.5, 2, 3], 'mt_GRWwTDZ3wD': [2, 2.5, 3], 'mt_zOWwLxa77y': [2, 2.5, 3], 'mt_w6MxaaoMXZ': [2.5, 3, 3.5], 'mt_Lb2ZnMdkYR': [2.5, 3, 3.5], 'mt_pjfmCMMPjO': [3, 3.5, 4], 'mt_K3R0yaHVcx': [2.5, 3, 3.5],
    'mt_AR-K72OIIO': [2.5, 3.5, 3.5], 'mt_K5jM7vlVhA': [3, 3.5, 4], 'mt_18fK9sQdIz': [3, 3.5, 4], 'mt_MCu_SNg_OW': [3, 3.5, 4], 'mt_p-nbe0w_lf': [3, 3.5, 4],
    // fractions and money
    'mt_-hTTat0mBR': [1.5, 2, 2.5], 'mt_g3W0mdADVu': [1.5, 2.5, 2.5], 'mt_gC-6JXAG5S': [1.5, 2, 3], 'mt_hyvHv2BCwb': [2, 2.5, 2.5], 'mt_cFltwUQi-d': [2, 3, 3.5], 'mt_Xp-rj46S2w': [2, 2.5, 3], 'mt_a1FdAsRKOF': [3, 3.5, 4], 'mt_AYzE1EAvI0': [3, 3.5, 4], 'mt_ndGqFPWyen': [2.5, 3, 3.5], 'mt_Ep7TDFuYUa': [3, 3.5, 4], 'mt_YzM5goBctT': [3, 3.5, 4],
    'mt_AF2BeFQwfX': [2, 2.5, 3], 'mt_pbuhUQJjtt': [1.5, 2.5, 3], 'mt_iQYPw8bMfN': [2, 2.5, 3],
    // time and calendar
    'mt_0XxyaQLRhn': [1.5, 1.5, 2], 'mt_HNOPGJYiRK': [2, 2.5, 3], 'mt_UNzojLkNdm': [3, 3.5, 4], 'mt_4emC463IyW': [2, 2.5, 3], 'mt_IL86kadLSS': [2, 2.5, 3], 'mt_4m8BimI4G5': [3, 3.5, 4], 'mt_tVvZVWO5d6': [2, 2.5, 3], 'mt_bj1YCgNWUx': [1, 1.5, 1.5], 'mt_EXlmTURK_o': [2, 2.5, 3],
    // measuring
    'mt_-P1kdZhHbL': [.5, .5, 1.5], 'mt_KaF0SQvaiu': [1.5, 2, 2], 'mt_6oxQPNLHNv': [2, 2.5, 3], 'mt_4lp_b5Pzik': [2, 2.5, 2.5], 'mt_zd0YkB3xNj': [1.5, 2, 2], 'mt_bnwHo5wfCD': [1.5, 2, 2.5], 'mt_e7tLi9SCIE': [2, 2.5, 3], 'mt_DOe893F6gN': [2, 2.5, 3], 'mt_wE7-Gs9ENL': [3, 3.5, 4], 'mt_y1n0Zwhoca': [2.5, 3, 3.5],
    // shapes, places, graphs and chance
    'mt_fEuoBYw6bU': [1, 1.5, 1.5], 'mt_zuOGOGFAKb': [1.5, 2, 2], 'mt_sBcRdUfAzV': [1.5, 2, 2], 'mt_Mnodea7mG_': [2, 2.5, 3], 'mt_UooUHC_V7U': [1.5, 2, 3], 'mt_Xt1cRqaBOW': [1.5, 2, 3], 'mt_MFfYcnv6Tv': [2.5, 3, 3.5], 'mt_8OAGVdeTJ_': [2.5, 3, 3.5], 'mt_h0CVtqI2xo': [3, 3.5, 4], 'mt_u23IGDxOpk': [2.5, 3.5, 4.5],
    'mt_hR2Y7NhMSY': [2.5, 3, 3.5], 'mt_hRZyKvz1KN': [2, 3, 3.5], 'mt_TdV9YGJEoY': [1, 2, 2.5], 'mt_61Pa4Eksva': [1.5, 2, 2.5], 'mt_w4cUnN_SsQ': [2, 2.5, 2.5], 'mt_HX8VtJRt0Y': [2, 2.5, 3], 'mt_c29FaCTNsx': [1.5, 2, 2.5], 'mt_VhBH8wrFC6': [1.5, 2.5, 2.5], 'mt_r8XnXwRA6g': [2, 2.5, 3], 'mt_QpJydot2Kh': [2, 2.5, 3], 'mt_iFFKZd-Vgv': [2, 2.5, 3],
  };
  const gradeOf = (id, level) => GRADES[id]?.[level - 1];
  const isStretch = (id, level) => gradeOf(id, level) >= STRETCH;
  // The level to ask: the wanted one, or the nearest one that fits this child. easy: the child cannot do the easy ones yet. stretch: the child does very well. later: the child is still busy with Year 2, so nothing like Year 4. null: nothing about this point for now
  function fit(id, level, { easy, stretch, later }) {
    const g = GRADES[id], ok = l => (easy || g[l - 1] > EASY) && (stretch || g[l - 1] < STRETCH) && !(later && g[l - 1] >= NEXT);
    return !g || level > 3 ? level : [level, level - 1, level + 1, level - 2, level + 2].find(l => l > 0 && l < 4 && ok(l)) ?? null;
  }
  return { GRADES, EASY, NEXT, STRETCH, gradeOf, isStretch, fit };
})();

if (typeof module !== 'undefined') module.exports = MATHS_GRADES;
