export const lines = {
  meal: ['नमस्ते! म सारा। तपाईंले आज खाना खानुभयो?', 'Namaste, I’m Sara. Have you eaten today?'],
  med: ['तपाईंले आफ्नो औषधि लिनुभयो?', 'Have you taken your medicine?'],
  due: [
    'नमस्ते! म सारा। स्क्रिनमा देखिएको औषधि लिनुभयो?',
    'Namaste, I’m Sara. Have you taken the medicine shown here?',
  ],
  food: ['आज खाना खानुभयो?', 'Have you eaten today?'],
  mood: ['आज तपाईंलाई कस्तो महसुस भइरहेको छ?', 'How are you feeling today?'],
  follow: ['अघिल्लो पटक बताउनुभएको समस्या अहिले कस्तो छ?', 'How is the concern you mentioned last time?'],
  sleep: ['हिजो राति राम्रोसँग सुत्नुभयो?', 'Did you sleep well last night?'],
  note: ['परिवारलाई अरू केही भन्न चाहनुहुन्छ?', 'Anything else you’d like to tell your family?'],
  bye: ['धन्यवाद। आफ्नो ख्याल राख्नुहोला।', 'Thank you. Take care of yourself.'],
  urgent: [
    'तुरुन्तै स्थानीय आपत्कालीन सेवामा फोन गर्नुहोस्। परिवारको सन्देश नपर्खनुहोस्।',
    'Call local emergency services now. Don’t wait for a family response.',
  ],
};
export function nepal(now = Date.now()) {
  return new Date(now + 20700000).toISOString().slice(0, 16);
}
export function localMs(day, at = '00:00') {
  return Date.parse(day + 'T' + at + ':00+05:45');
}
export function shift(day, n) {
  return nepal(localMs(day) + n * 864e5).slice(0, 10);
}
export function summary(doses, start, end, now = Date.now()) {
  const subset = doses.filter((d) => d.day >= start && d.day <= end && d.due <= now);
  const count = (s) => subset.filter((d) => d.status === s).length;
  const taken = count('taken'),
    missed = count('missed'),
    total = subset.length;
  return {
    total,
    taken,
    missed,
    unknown: total - taken - missed,
    percent: total ? Math.round((taken * 100) / total) : null,
  };
}
export const emergency =
  /chest pain|can.?t breathe|cannot breathe|difficulty breathing|unconscious|severe bleeding|overdose|suicid|छाती.{0,8}दुख|सा[सँ].{0,9}(फेर्न|गाह्रो)|बेहो[सश]|धेरै रगत|आत्महत्या/iu;
