// src/whatsappHandler.ts
import twilio from "twilio";
import { Request, Response } from "express";

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const fromNumber = process.env.TWILIO_WHATSAPP_NUMBER; // e.g., "whatsapp:+14155238886"

const client = twilio(accountSid, authToken);

// Format lesson plan for WhatsApp (compact, readable)
function formatForWhatsApp(plan: any): string {
  let msg = `📚 *${plan.chapterTitle || 'Lesson Plan'}*\n\n`;
  msg += `🎯 *Objective:*\n${plan.learningObjective}\n\n`;
  msg += `📦 *Materials:*\n${plan.materialsNeeded?.join(', ')}\n\n`;
  msg += `🎣 *Opening:*\n${plan.openingHook}\n\n`;
  
  if (plan.activities && Array.isArray(plan.activities)) {
    msg += `📝 *Activities:*\n`;
    plan.activities.forEach((act: any, i: number) => {
      msg += `${i+1}. *${act.title}* (${act.duration})\n${act.description.substring(0, 100)}...\n\n`;
    });
  }
  
  msg += `✅ *Assessment:*\n${plan.assessment}\n\n`;
  msg += `🏠 *Homework:*\n${plan.homework}\n\n`;
  msg += `💝 *Note:* ${plan.teacherNote}\n\n`;
  msg += `💰 Cost: ${plan.estimatedCost || '₹0'}`;
  
  return msg;
}

// Handle incoming WhatsApp message
export async function handleWhatsAppMessage(req: Request, res: Response) {
  const { Body: message, From: from, ProfileName: name } = req.body;
  
  console.log(`[WHATSAPP] Message from ${name} (${from}): ${message}`);
  
  try {
    // Forward to your existing lesson plan logic
    const response = await fetch('http://localhost:3000/api/teacher/whatsapp-query', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        phoneNumber: from,
        message: message,
        teacherProfile: {
          board: "KSEEB",
          grade: 8,
          subject: "Science",
          language: "kannada"
        }
      })
    });
    
    const data = await response.json();
    
    // Format and send reply
    let replyText: string;
    
    if (data.response && data.response.learningObjective) {
      // It's a lesson plan
      replyText = formatForWhatsApp(data.response);
    } else if (typeof data.response === 'string') {
      replyText = data.response;
    } else {
      replyText = JSON.stringify(data.response, null, 2);
    }
    
    // Send WhatsApp reply
    await client.messages.create({
      body: replyText,
      from: fromNumber,
      to: from
    });
    
    res.status(200).send('OK');
    
  } catch (err) {
    console.error('[WHATSAPP ERROR]', err);
    
    // Send error message to user
    await client.messages.create({
      body: 'Sorry, I could not generate the lesson plan. Please try again later.\nಕ್ಷಮಿಸಿ, ಪಾಠ ಯೋಜನೆಯನ್ನು ರಚಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ನಂತರ ಪ್ರಯತ್ನಿಸಿ.',
      from: fromNumber,
      to: from
    });
    
    res.status(500).send('Error');
  }
}

// Send proactive message (for notifications)
export async function sendProactiveMessage(to: string, message: string) {
  await client.messages.create({
    body: message,
    from: fromNumber,
    to: to
  });
}