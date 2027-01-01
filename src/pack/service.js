// Each reply has its own customer reaction. The coaching note explains the preferred action.
function turn(skill, best, coach, ...choices) {
  return { skill, best, coach, choices };
}

export const visits = [
  {
    name: "Maya", title: "A jacket for Friday", profile: "Quiet and undecided · First client visit",
    brief: "On the rack in M: a slim navy blazer for $90, a relaxed navy jacket for $95 and a relaxed black jacket for $85.",
    opening: "I need a jacket for Friday. I’m not sure where to start.",
    turns: [
      turn("Discover the need", 1, "Ask about the occasion, fit and spending limit before pulling pieces.",
        ["Shall we start with our best seller?", "Maybe. I need navy in M with room for a sweater. My limit is $100."],
        ["What will you wear it over, and what size, color and budget work for you?", "A sweater. I’d like navy in M with room to move, under $100."]),
      turn("Match the request", 0, "The relaxed navy M meets the color and budget limits and gives room to try a layer.",
        ["Try the relaxed navy M at $95 over your sweater.", "That sounds promising. I’ll be sitting on a train for two hours."],
        ["The slim navy M is $90. Let’s save you $5.", "I’m worried it’ll pull over my sweater, especially on the train."]),
      turn("Check comfort", 1, "Test the actual movement with the layer on. A size label cannot guarantee fit.",
        ["An M should be fine for the train.", "I’d still like to check before buying."],
        ["Would you like to sit and reach forward in the relaxed M with your sweater on?", "Yes, that will help me decide."])
    ]
  },
  {
    name: "Noah", title: "A size exchange", profile: "In a hurry · Leaving for a trip",
    brief: "This shop exchanges unworn, tagged shirts with a receipt within 14 days. Same style and color cost nothing extra. Two L shirts are listed, one reserved.",
    opening: "I bought this blue shirt in M last week. Can I swap it for L before my train?",
    turns: [
      turn("Check eligibility", 0, "Verify the date, condition and receipt before promising an exchange.",
        ["May I check the receipt and tags? Has it been worn?", "Here’s the receipt from six days ago. It’s unworn and tagged."],
        ["Yes, anything from last week qualifies.", "Even without checking? It’s unworn and tagged. Here’s my six-day-old receipt."]),
      turn("Protect the hold", 1, "Only one unit is unreserved. Check its actual size and condition.",
        ["I’ll grab the reserved L by the till.", "Isn’t that someone else’s order? I can see another L on the rail."],
        ["I’ll leave the hold intact and check the other L on the rail.", "Thank you. That looks like the right shirt."]),
      turn("Explain the price", 0, "The shop allows a qualifying size swap at no extra cost, even after a promotion.",
        ["I’ve checked the unreserved blue L. It’s the same style, so there’s no extra charge.", "Perfect. I have time to make my train."],
        ["The sale ended. You’ll need to pay the difference.", "But I only changed sizes. Can you check the policy?"])
    ]
  },
  {
    name: "Alex", title: "A split seam", profile: "Frustrated · Wants a refund",
    brief: "A reported fault needs a supervisor’s review. The sale sign covers changes of mind only. A lead is available now. Follow local consumer law.",
    opening: "The sleeve split the first time I wore this sale jacket. I want my money back.",
    turns: [
      turn("Listen", 1, "Acknowledge the inconvenience and ask permission to inspect the item.",
        ["Sale returns are restricted. Have you seen the sign?", "I have. The sleeve came apart. I didn’t change my mind."],
        ["I’m sorry that happened. May I see where the seam opened?", "Yes, here under the arm. I wore it once."]),
      turn("Separate a fault from a preference", 0, "Record the reported fault and refund request. The sale sign does not resolve a fault claim.",
        ["I’ll document the split and your refund request for our lead.", "Thanks. Can I get a decision today?"],
        ["I can offer store credit without involving anyone.", "I asked for a refund. Who can review it today?"]),
      turn("Arrange a handoff", 1, "Offer an immediate review without promising a remedy you cannot authorize.",
        ["Our lead will definitely refund you in cash.", "Can you guarantee that before they inspect it?"],
        ["Our lead is here. I’ll explain what happened and ask them to review the options with you now.", "Yes, please bring them over."])
    ]
  },
  {
    name: "Sam", title: "A gift refund", profile: "Cautious · Returning a gift privately",
    brief: "For eligible change-of-mind returns, this fictional shop offers gift credit with a gift receipt or a refund to the original payment method with the original receipt. Never share buyer details.",
    opening: "This gift qualifies for return. Could you refund it to my own card?",
    turns: [
      turn("Check proof", 0, "Identify the receipt type without looking up private purchase details.",
        ["Do you have the original receipt or a gift receipt?", "A gift receipt. I’d rather handle this myself."],
        ["Give me the buyer’s name and I’ll look up their card.", "I’d prefer not to share their name. I have a gift receipt."]),
      turn("Explain options", 1, "A gift receipt qualifies for gift credit here. Explain the refund route without revealing payment details.",
        ["We can refund any card with a gift receipt.", "Are you sure? The receipt mentions gift credit."],
        ["I can offer gift credit. A refund needs the original receipt and goes back to the original payment method.", "I see. I’d like to keep this private."]),
      turn("Confirm consent", 0, "Let the recipient choose before processing a return.",
        ["Would you like gift credit now, or time to decide?", "Gift credit would work for me."],
        ["I’ll process gift credit now to save time.", "Please wait. I haven’t agreed yet."])
    ]
  }
];

// Each new scenario pairs two possible replies with the shopper's next line.
function visit(name, title, profile, brief, opening, ...steps) {
  visits.push({name, title, profile, brief, opening,
    turns: steps.map(([skill, best, coach, a, b, x, y]) => turn(skill, best, coach, [a,x], [b,y]))});
}

visit("Eli","Picking a size","Unsure · First work trousers","One straight cut comes in two lengths. The tailor needs three days.","I need trousers for tomorrow.",
  ["Ask about fit",0,"Find the actual constraint.","Where do they feel wrong?","Shall we go up a size?","The waist fits but the hem drags.","The waist is fine. It’s the length."],
  ["Choose a length",0,"Keep the waist and try a shorter leg.","Try the shorter length in this waist.","I’ll book the tailor.","Can I check with my work shoes?","I need them tomorrow. Can we try a shorter pair?"],
  ["Test movement",1,"Check hem clearance in the shoes worn at work.","Standing still is enough.","Try walking in your work shoes.","I’m worried I’ll trip.","That feels much better."]);

visit("Jo","A belt to match","Budget conscious · Cross-selling","The jeans cost $68. An optional belt costs $12. No other charges.","Can we stay under $85?",
  ["Ask permission",1,"Ask before adding an accessory.","I’ll add a belt.","Would you like to see a belt?","Only if it fits my budget.","Yes, if the total works."],
  ["Quote the total",1,"State both prices and the combined cost.","The belt is only $12.","It’s $68 alone or $80 with the belt.","So what is the total?","I think I’ll just take the jeans."],
  ["Respect a decline",0,"Stop selling when the customer decides.","Just the jeans for $68, then?","You still have $17 to spend.","Yes, thanks.","I’d like to save it."]);

visit("Ari","A bag upgrade","Practical · Upselling","A $60 tote has no closure. A $78 version has a zip. Both fit a laptop.","I ride a crowded train. My limit is $80.",
  ["Explore the commute",0,"Identify which feature matters.","What bothers you on the train?","Shall I show our most expensive tote?","I want a zip.","Only if it closes securely."],
  ["Compare value",1,"Explain the $18 difference.","The $78 bag is better.","Both fit your laptop. The extra $18 adds a zip.","What does the extra money buy?","Can I test it?"],
  ["Demonstrate",1,"Check access without promising theft protection.","A zip guarantees safety.","Try closing the zip with your laptop inside.","Can you really guarantee that?","I can reach it easily."]);

visit("Kim","An online pickup","Time pressed · Collection","Release requires the pickup code or approved ID verification. A name alone is insufficient.","My phone died. My order is ready.",
  ["Find another route",1,"Offer the approved alternative.","Tell me your surname.","Can we check your approved ID instead?","I have ID too.","Yes, here it is."],
  ["Verify privately",0,"Avoid announcing personal details.","Let’s check the ID against the order here in private.","I’ll read the address aloud.","The details match. Can I check the size?","Please don’t. Can we check the size?"],
  ["Check the handoff",0,"Complete verification before releasing goods.","Once verified, we’ll match the size to your order together.","Take the bag while I finish the ID check.","Thanks for checking.","I can wait for confirmation."]);

visit("Rae","A missed delivery","Disappointed · Event tomorrow","Delivery is delayed. A nearby shop lists one dress. Only staff there can confirm a hold.","I needed that dress tonight.",
  ["Clarify timing",0,"Find the last useful collection time.","I’m sorry. How late can you collect?","I’ll reorder it.","By six. Is there one nearby?","That’s too late. I can collect by six."],
  ["Check supply",1,"Listed stock may be unavailable.","The other shop has one guaranteed.","May I call the other shop to verify the size?","Please check first.","Yes, and ask for a hold."],
  ["Set expectations",0,"Wait for an explicit confirmation.","I’ll confirm the hold and deadline before you travel.","Head over while I call.","Thanks, I’ll wait.","I can’t risk a wasted trip."]);

visit("Ben","Two offers","Careful · Compare prices","A $100 coat qualifies for 20% off or a $15 voucher. Offers cannot combine. The voucher expires tonight.","Which deal saves more today?",
  ["Explain the rule",1,"Disclose exclusions early.","We can try both together.","Only one offer applies. Shall we compare?","The sign says one only.","Yes, please."],
  ["Calculate",1,"Twenty percent of $100 is $20.","The voucher brings it to $80.","The sale gives $80 versus $85 with the voucher.","Isn’t $100 minus $15 equal to $85?","What if I save my voucher?"],
  ["Disclose expiry",0,"Explain expiry before taking payment.","It expires tonight. The sale still saves $5 more here.","Use it next week.","I’ll take the sale price.","Isn’t it expiring today?"]);

visit("Liv","A private fitting","VIP · Discretion","No guest details may be shared. A private fitting room is booked until four. A screened room is free.","Who is using my usual room?",
  ["Protect identity",0,"Give availability without identifying the guest.","I can confirm the time, but not the guest.","I can give you their initials.","When will it be free?","I only need the time."],
  ["Honor commitments",1,"Do not displace a confirmed guest.","I’ll ask them to leave now.","It’s booked until four. A screened room is free now.","I’d rather avoid a scene.","Can you let me know when it opens?"],
  ["Agree contact",1,"Ask permission and use a discreet channel.","I’ll announce your name on the floor.","Would a quiet update in person work?","Please don’t announce me.","Yes, thank you."]);

visit("Ira","A sensitive fitting","Self-conscious · Adaptive service","Two cuts have the same waist size. A quieter fitting area is available.","This pair feels wrong. I don’t want people watching.",
  ["Offer privacy",1,"Give the shopper control of the setting.","Let’s measure you here.","Would you prefer our quieter fitting area?","Can we go somewhere private?","Yes. These pull when I sit."],
  ["Discuss the garment",0,"Describe the cut without judging a body.","We can try more room through the seat at the same waist.","Your body needs a bigger size.","Will you wait nearby?","I’d rather compare cuts."],
  ["Respect boundaries",0,"Wait for a clear invitation before approaching.","I’ll stay outside until you ask for help.","I’ll step in to check the fit.","That’s reassuring.","Please wait outside."]);

visit("Sol","A material concern","Cautious · Skin sensitivity","The shell is cotton. The lining label is unreadable. Only the supplier can verify it.","I react to wool. Is this safe?",
  ["Recognize limits",0,"Never make a medical guarantee.","I can check materials but can’t guarantee a reaction-free garment.","Cotton is always safe.","What about the lining?","What if the lining contains wool?"],
  ["Check evidence",0,"Distinguish the shell from the lining.","The shell is cotton. I can’t verify the lining yet.","The shell label covers everything.","Can you check with the supplier?","Could we verify that?"],
  ["Follow up",1,"Offer verification without asking the shopper to take a risk.","Try it while we wait.","I can request written confirmation or show a fully labeled option.","I won’t risk it.","Let’s look at the labeled option."]);

visit("Uma","An expensive return","Upset · Payment dispute","The receipt shows a $400 card payment. A matching return is pending. Only the payments lead can investigate. Never request full card numbers.","I still haven’t received my refund.",
  ["Acknowledge concern",1,"Check the return reference privately.","That’s the bank’s problem.","I’m sorry. May we check your return reference privately?","Can you check the reference?","Yes. It says pending."],
  ["Avoid duplicate payments",1,"Escalate pending transactions before any new payment.","I’ll issue another $400.","Our payments lead can trace it before any further action.","Could that duplicate it?","Will it arrive today?"],
  ["Set a checkpoint",0,"Promise an update rather than a bank settlement.","I can arrange an update today, but can’t confirm bank timing.","It will clear today.","An update would help.","Is that guaranteed?"]);

visit("Kai","A competing claim","VIP · Last item conflict","The last bag is reserved until six. A second location may have one. No confidential details may be shared.","I spend a lot here. Sell me that bag now.",
  ["Apply the hold fairly",0,"Loyalty does not override a confirmed hold.","I’ll honor the reservation until six and check another store.","I can make an exception for you.","Who is it for?","Will you tell the other buyer?"],
  ["Protect privacy",1,"Keep the discussion on availability.","I can tell you their membership level.","I can’t discuss another guest. May I verify stock elsewhere?","I just want a bag today.","Yes, but I leave soon."],
  ["Plan a fallback",0,"Confirm stock and travel time before making a promise.","What’s your deadline? I’ll check a confirmed pickup or offer an alternative.","Go now. They probably have one.","I can wait ten minutes for confirmation.","I can’t make a wasted trip."]);

export const tiers = ["Beginner","Intermediate","Advanced"];
export const skills = ["Understanding needs","Choosing a response","Closing the conversation"];
export function serviceReport(save) {
  const results = visits.map(v => {
    const value = save.serviceResults?.[v.name];
    return Array.isArray(value) && value.length === 3 && value.every(b => typeof b === "boolean") ? value : null;
  });
  const completed = results.filter(Boolean).length;
  const scores = skills.map((_,i) => results.filter(r => r?.[i]).length);
  return {results, completed, scores};
}
