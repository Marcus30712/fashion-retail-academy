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
