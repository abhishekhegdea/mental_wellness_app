import express from 'express';
import type { Request, Response } from 'express';
import Chat from '../models/Chat';
import EscalatedChat from '../models/EscalatedChat';
import User from '../models/User';
import axios from 'axios';

const router = express.Router();

// Simple NLP mapping from keywords to therapist specialization
function getSpecializationFromMessage(message: string): string {
  const msg = message.toLowerCase();
  if (msg.includes('anxiety') || msg.includes('panic')) return 'anxiety';
  if (msg.includes('depress') || msg.includes('hopeless')) return 'depression';
  if (msg.includes('stress') || msg.includes('stressed')) return 'stress';
  if (msg.includes('relationship') || msg.includes('friend') || msg.includes('family')) return 'relationships';
  if (msg.includes('sleep') || msg.includes('insomnia')) return 'sleep';
  if (msg.includes('motivat') || msg.includes('inspire')) return 'motivation';
  if (msg.includes('self-care') || msg.includes('self care')) return 'self-care';
  // fallback
  return 'general';
}

// Escalation keywords
const escalationKeywords = [
  'suicide', 'kill myself', 'end my life', 'can\'t go on', 'hopeless', 'worthless', 'no reason to live', 'human help', 'talk to a human', 'need a real person', 'crisis', 'urgent', 'emergency'
];

// Enhanced AI response function for mental health explanations
function getAIResponse(message: string): string {
  const msg = message.toLowerCase();
  if (msg.includes('sad') || msg.includes('unhappy') || msg.includes('down'))
    return 'I hear that you are feeling sad. It is okay to feel this way. Remember, every emotion is valid and you are not alone. Take a deep breath, and know that brighter days are ahead. You are stronger than you think.';
  if (msg.includes('anxiety') || msg.includes('anxious') || msg.includes('panic'))
    return 'It sounds like you are experiencing anxiety. I am here to listen. Try to focus on your breathing and remind yourself that this feeling will pass. You are capable of overcoming challenges, and you deserve peace.';
  if (msg.includes('depress') || msg.includes('hopeless') || msg.includes('worthless'))
    return 'Thank you for sharing how you feel. You matter, and your feelings are important. Even when things seem dark, there is hope. Consider reaching out to someone you trust or a professional. You are not alone.';
  if (msg.includes('stress') || msg.includes('stressed'))
    return 'Stress can feel overwhelming. Remember to take breaks and be kind to yourself. You are doing your best, and that is enough. Would you like some tips for relaxation or motivation?';
  if (msg.includes('motivat') || msg.includes('motivate') || msg.includes('inspire'))
    return 'You are capable of amazing things! Every step forward, no matter how small, is progress. Keep believing in yourself. I am cheering for you!';
  if (msg.includes('self-care') || msg.includes('self care'))
    return 'Taking care of yourself is a sign of strength. Make time for things that bring you joy and peace. You deserve kindness, especially from yourself.';
  if (msg.includes('sleep') || msg.includes('insomnia') || msg.includes('tired'))
    return 'Rest is important for your well-being. Try to create a calming bedtime routine and give yourself permission to rest. You are worthy of care and comfort.';
  if (msg.includes('relationship') || msg.includes('friend') || msg.includes('family'))
    return 'Relationships can be complex. Remember, open communication and empathy go a long way. You are valued, and you deserve healthy connections.';
  if (msg.includes('lonely') || msg.includes('alone'))
    return 'Feeling lonely can be hard. Please know that you are not alone in this world. Reaching out, even just to talk, is a brave step. I am here to listen.';
  if (msg.includes('help') || msg.includes('support'))
    return 'It is strong to ask for help. You are not a burden. If you need support, consider talking to someone you trust or a professional. You are important.';
  if (msg.includes('what is mental health'))
    return 'Mental health is about how we think, feel, and act. It is just as important as physical health. Taking care of your mind is a sign of strength.';
  if (msg.includes('therapy') || msg.includes('therapist'))
    return 'Therapy is a safe space to talk and heal. If you are considering it, that is a positive step. Would you like to know more about how therapy can help?';
  if (msg.includes('cope') || msg.includes('coping'))
    return 'Coping can mean different things for everyone. Try to find what soothes you—maybe music, a walk, or talking to someone. You are resilient.';
  // fallback: always provide a supportive, motivational, and empathetic answer
  return 'Thank you for opening up. Your feelings are valid, and I am here to listen and support you. Remember, you have overcome so much already, and you have the strength to keep going. If you want to talk more or need motivation, I am here for you.';
}

// Helper: Call Groq API (instead of OpenAI)
async function getGroqResponse(messages: {role: string, content: string}[]): Promise<string> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) return 'AI service unavailable (missing API key).';
  try {
    const response = await axios.post(
      'https://api.groq.com/openai/v1/chat/completions',
      {
        model: 'llama3-70b-8192',
        messages,
        max_tokens: 200,
        temperature: 0.7,
      },
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
      }
    );
    return response.data.choices[0].message.content.trim();
  } catch (err) {
    return 'Sorry, I am having trouble connecting to the AI service right now.';
  }
}

// Chatbot endpoint
router.post('/', async (req: Request, res: Response) => {
  try {
    const { user, message } = req.body;
    // Escalation detection
    const isEscalation = escalationKeywords.some(keyword => message.toLowerCase().includes(keyword));
    if (isEscalation) {
      // NLP: find specialization
      const specialization = getSpecializationFromMessage(message);
      // Find best therapist with that specialization
      const therapist = await User.findOne({ role: 'therapist', specialization: { $regex: new RegExp(specialization, 'i') } });
      if (!therapist) {
        // fallback: any therapist
        const anyTherapist = await User.findOne({ role: 'therapist' });
        if (!anyTherapist) {
          return res.json({ response: 'We are unable to assign a therapist at this time. Please try again later.', chat: null });
        }
        // Save escalation
        await EscalatedChat.create({ user, question: message, specialization, assignedTherapist: anyTherapist._id, status: 'open', createdAt: new Date() });
      } else {
        await EscalatedChat.create({ user, question: message, specialization, assignedTherapist: therapist._id, status: 'open', createdAt: new Date() });
      }
      // Save to chat history
      const chat = await Chat.findOneAndUpdate(
        { user },
        { $push: { messages: [
          { sender: 'user', text: message, timestamp: new Date() },
          { sender: 'ai', text: 'Your question has been escalated to a therapist. Please wait for their response.', timestamp: new Date() }
        ] } },
        { upsert: true, new: true }
      );
      await User.findByIdAndUpdate(user, { lastActivity: new Date() });
      return res.json({ response: 'Your question has been escalated to a therapist. Please wait for their response.', chat });
    }
    // --- Advanced AI Chatbot with Groq API integration ---
    // Get last 5 chat messages for context
    const chatDoc = await Chat.findOne({ user });
    let contextMessages: {role: string, content: string}[] = [
      { role: 'system', content: 'You are a supportive, empathetic, and motivational mental health assistant. Listen to the user, validate their feelings, and offer encouragement, emotional hearing, and practical tips. If you detect sadness, anxiety, or distress, respond with extra care and motivation. Suggest resources if appropriate.' }
    ];
    if (chatDoc && Array.isArray(chatDoc.messages)) {
      const lastMsgs = chatDoc.messages.slice(-5);
      for (const m of lastMsgs) {
        contextMessages.push({ role: m.sender === 'user' ? 'user' : 'assistant', content: m.text });
      }
    }
    contextMessages.push({ role: 'user', content: message });
    // Call Groq
    const aiResponse = await getGroqResponse(contextMessages);
    // Save to chat history
    const chat = await Chat.findOneAndUpdate(
      { user },
      { $push: { messages: [
        { sender: 'user', text: message, timestamp: new Date() },
        { sender: 'ai', text: aiResponse, timestamp: new Date() }
      ] } },
      { upsert: true, new: true }
    );
    await User.findByIdAndUpdate(user, { lastActivity: new Date() });
    res.json({ response: aiResponse, chat });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

export default router; 