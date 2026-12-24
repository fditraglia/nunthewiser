# Nun the Wiser

A free, open source party game for 3 to 8 people in one room, each on their own phone, at **nunthewiser.app**. Every sister in the convent knows the secret word except one: an impostor in a borrowed habit.

Write all text, word lists and art from scratch. Copy nothing from any published game or film.

## How a round works

1. Every player turns over a card on their own phone. Each sister's card says "The word is rain". The impostor's says "You are the impostor". Every phone then shows the same 16 words, one of which is the secret word.
2. The app names a sister to start. Going clockwise, each player says one word related to the secret word. Groups of 3 or 4 go around twice; larger groups go around once. Nobody may use a word from any entry on the list or repeat a clue. A player who does so gives another clue.
3. Everyone discusses who the impostor is. Lying is allowed.
4. **The accusation:** on a count of three, everyone points at a suspect. Most votes is accused. If tied, everyone votes again, choosing between the tied players. Nobody may vote for themselves. If still tied, the impostor escapes.
5. The accused says truthfully whether they are the impostor. If they are not, the impostor has escaped. A caught impostor gets one guess at the word, aloud.
6. Everyone taps through to the reveal, which shows the impostor, their cover story and the word.

**Scoring:** an impostor who escapes gets 2 points. One who is caught but guesses the word gets 1. If the impostor is caught and guesses wrong, every other sister gets 1. After the chosen number of rounds, the highest total wins, and ties are shared.

If a round goes wrong, for example because someone says the word aloud, everyone skips it and nobody scores. It still counts toward the number of rounds.

The app keeps the score. Each player taps whether the impostor was caught, and if so whether the guess was right, on their own phone, and every phone calculates the same totals.

## Screens

Each screen gives one instruction and has one main button. During a round, show only what players need at that moment and cannot already know. Rules that never change belong in "How to play". Do not add anything unimportant that looks important: rare options belong behind "Help!" or "More options".

1. **Title:** "There's an impostor hiding in the convent." and "A party game for 3–8 players", like the front of a game box, then "Enter the convent" and "How to play".
2. **Who is playing?** Enter the player names. Names can be first names or nicknames, up to 12 characters, and must all be different. Start with three empty boxes. "Add a player" adds another, up to eight, and any box can be removed while there are more than three. Every box must have a name before continuing, so the number of players is always the number of names. Behind "More options" are the number of rounds (1 to 16, starting at 10) and the themes, which all start ticked. At least one must stay ticked. The main button is "Next".
3. **Join the convent:** a QR code and a link to copy. The names, number of rounds and themes travel in the link, so nobody else has to enter them.
4. **Which sister are you?** One button per player, such as "Sister Dan".
5. **Each round,** with the round number, "Back" and "Help!" at the top:
   1. **"Sister Dan, peek at your card":** a large card, face down. Once it has been turned over, "Got it" continues.
   2. **The words:** the theme and its 16 words on a white card, then "Sister Cara starts. Go around twice." A small copy of the player's card can be turned over again. "We've voted" continues.
   3. **"Did you catch the impostor?"** "Yes" or "No".
   4. **"Impostor, what's the word?",** only if caught: the 16 words again and "Reveal the word".
   5. **The reveal:** "Sister Dan was really a jewel thief. The word was rain." If the impostor was caught, "Was the guess right?" with "Yes" and "No", which lead to the next round. Otherwise "Next round".
6. **Final scores:** the winner and every player's total. Only the phone that set up the game shows "New game", which starts again with the same names, number of rounds and themes filled in. The other phones say "To play again, scan the new code from the person who set up this game."

"Back" undoes one tap at a time, including into the previous round, so a wrong answer is easy to correct.

**Help!** lists problems in the players' own words: "How to play", "What's the score?", "Someone gave the word away" (skips the round, after asking), "My phone is on the wrong round", "I'm not Sister Dan" and "Leave this game" (after asking). The scores include "Change a result", which lets the player correct any finished round.

## Keeping the secret

- The secret is on a card. Tapping the card turns it over, and tapping again turns it back. It also turns itself back after five seconds, and whenever the player switches to another app, locks the phone or refreshes the page. There is no second way to do this and no setting for it.
- Both roles look identical apart from the words: same layout, size, color and art. No sound or vibration.
- Show both messages as a small line above a large one, on a card that is always the same size: "The word is" above "rain", and "You are the" above "impostor". Long entries must fit without changing the card.
- Never highlight the secret word in the list. The order in which the 16 words are displayed must give no clue to the order in which they are used as secret words.
- Show the cover story only at the reveal. Do not hint at it on the impostor's phone.

## How it is built

- A static page in plain HTML, CSS and JavaScript, hosted on GitHub Pages at the custom domain nunthewiser.app. No server, accounts, tracking or third-party requests. Works offline once loaded, including after a refresh, using a service worker (a script that stores the page on the phone). The QR code generator and the typeface are bundled with the app.
- Phones never communicate. The join link carries a random game number, the player names, the number of rounds and the chosen themes, all after the `#`, so none of it is sent to the web host. Show names as plain text only, never as HTML.
- Every release of the code and content together gets a version number and stays online at its own address. A join link points to the version that created it, so an update never affects a game in progress.
- From the link and the round number, every phone calculates the same list, word, impostor, starting sister and cover story, using a seeded random generator with integer-only math.
- Every player is equally likely to be the impostor and to start, independently, every round. The impostor may start.
- Shuffle the chosen themes and take one per round, then go around again. Each time a theme comes back, use the next word from its own shuffled order, so no word repeats within a game. Cover stories do not repeat within a game either. The limit of 16 rounds guarantees both, even with a single theme.
- Each phone calculates the scores from the impostor in each round, which it already knows, and the outcomes tapped on it. Changing an outcome recalculates every total.
- Remember the game, whether this phone set it up, the chosen player, the round, the step within it and the tapped outcomes after a refresh. A phone moves forward only when its owner taps through a round, so none can be missed. A phone that is behind catches up the same way, and one that is ahead uses "Back".

## Content

Keep themes and cover stories in JSON files that anyone can edit.

**Themes:** use these 20 lists of 16. For any new theme, every entry should suggest at least six different clues, and a good clue should fit at least three other entries. Stories, people and places work best. Two or three less familiar entries per list are welcome, because bluffing is fun for honest nuns too.

- **Fairy tales:** Cinderella, Snow White, Sleeping Beauty, Rapunzel, Hansel and Gretel, Little Red Riding Hood, Goldilocks, Three Little Pigs, Jack and the Beanstalk, The Frog Prince, Rumpelstiltskin, Beauty and the Beast, The Little Mermaid, The Ugly Duckling, Pinocchio, Puss in Boots
- **Shakespeare plays:** Hamlet, Macbeth, Romeo and Juliet, Othello, King Lear, Julius Caesar, A Midsummer Night's Dream, The Tempest, Twelfth Night, Much Ado About Nothing, The Merchant of Venice, The Taming of the Shrew, As You Like It, Richard III, Henry V, Antony and Cleopatra
- **Musicals:** The Sound of Music, Cats, Annie, Grease, Hamilton, Wicked, Les Misérables, The Phantom of the Opera, West Side Story, Chicago, The Lion King, Mamma Mia!, Oklahoma!, My Fair Lady, Guys and Dolls, Fiddler on the Roof
- **Nursery rhymes:** Humpty Dumpty, Jack and Jill, London Bridge, Three Blind Mice, Little Bo-Peep, Baa Baa Black Sheep, Hickory Dickory Dock, Little Miss Muffet, Old MacDonald, Itsy Bitsy Spider, Twinkle Twinkle, Rock-a-bye Baby, Hey Diddle Diddle, Old King Cole, Mary's Little Lamb, Ring Around the Rosie
- **Greek myths:** Zeus, Medusa, Icarus, Pandora, Hercules, Midas, The Minotaur, The Trojan Horse, Narcissus, Achilles, Pegasus, The Cyclops, Poseidon, Aphrodite, Sisyphus, Orpheus
- **Bible stories:** Noah's Ark, Adam and Eve, David and Goliath, Jonah and the Whale, Crossing the Red Sea, The Nativity, The Tower of Babel, Daniel and the Lions, Samson and Delilah, Joseph's Coat, The Last Supper, The Prodigal Son, The Good Samaritan, The Ten Commandments, Cain and Abel, The Wedding at Cana
- **Historical figures:** Cleopatra, Napoleon, Isaac Newton, Joan of Arc, Leonardo da Vinci, Queen Victoria, Henry VIII, Genghis Khan, Marie Antoinette, Albert Einstein, Abraham Lincoln, Christopher Columbus, Florence Nightingale, William Shakespeare, Mozart, Galileo
- **Classic monsters:** vampire, werewolf, mummy, zombie, ghost, witch, Frankenstein's monster, dragon, troll, headless horseman, sea serpent, yeti, goblin, banshee, gargoyle, skeleton
- **Holidays:** Christmas, Halloween, Easter, Thanksgiving, Valentine's Day, New Year's Eve, St. Patrick's Day, Hanukkah, Diwali, Mother's Day, Independence Day, Carnival, Eid, April Fools' Day, Lunar New Year, May Day
- **In the villain's lair:** shark tank, trapdoor, white cat, volcano, laser, henchman, secret tunnel, self-destruct button, escape pod, throne, dungeon, control room, world map, safe, cape, piranhas
- **Jobs:** dentist, surgeon, butcher, pirate, burglar, astronaut, magician, firefighter, chef, spy, farmer, judge, beekeeper, pilot, barber, clown
- **Countries:** Italy, France, Japan, Brazil, Egypt, Australia, Greece, Mexico, India, Canada, Switzerland, Iceland, Spain, China, Scotland, Jamaica
- **Cities:** Paris, Rome, New York, London, Tokyo, Venice, Las Vegas, Sydney, Cairo, Rio de Janeiro, Amsterdam, Los Angeles, Moscow, Athens, Istanbul, Barcelona
- **Animals:** penguin, elephant, shark, owl, kangaroo, cat, crocodile, horse, bat, octopus, snake, peacock, polar bear, monkey, camel, bee
- **Places to hide:** attic, cellar, cave, wardrobe, convent, submarine, circus, treehouse, lighthouse, bakery, haystack, barn, theater, cemetery, castle, desert island
- **Food:** pizza, sushi, spaghetti, tacos, curry, pancakes, soup, hamburger, ice cream, cheese, chocolate, salad, popcorn, oysters, fondue, birthday cake
- **Sports:** boxing, tennis, golf, swimming, fencing, ice hockey, figure skating, surfing, soccer, baseball, basketball, sumo wrestling, archery, gymnastics, skiing, horse racing
- **Inventions:** wheel, telephone, light bulb, airplane, printing press, clock, camera, internet, umbrella, toilet, telescope, compass, bicycle, refrigerator, fireworks, television
- **Weather:** rain, snow, hail, fog, wind, thunder, lightning, frost, sunshine, clouds, rainbow, tornado, sleet, hurricane, heatwave, drought
- **At the convent:** bell, candle, choir, garden, cloister, library, chapel, veil, organ, gate, bench, window, bread, staircase, tower, sandals

**Cover stories:** "Sister Dan was really..."

1. a jewel thief
2. a runaway bride
3. a lost plumber
4. a man who came in to use the bathroom
5. three raccoons in a habit
6. an escaped penguin
7. a spy from the convent next door
8. a tax inspector
9. a retired pirate
10. a mime who couldn't explain
11. a pizza driver with the wrong address
12. two children, one on the other's shoulders
13. a magician's missing assistant
14. a food critic, here for the soup
15. a real estate agent measuring the chapel
16. a time traveler, off by 400 years
17. a goalkeeper hiding from the fans
18. a ghost hunter
19. a substitute teacher
20. someone who thought this was a costume party

## Look and tone

- It should look like a real board game: a black table, white cards, and red stained-glass card backs with a nun and the name of the game. Black, white and one red only. Simple, original SVG shapes.
- Headings and cards use Grenze Gotisch, a readable blackletter typeface under an open license. Everything else uses the phone's own typeface.
- Title: four nuns in stained-glass windows, one with a mustache and muddy sneakers. Icon: one nun's face with a sideways glance.
- Disguise jokes appear only on the title and reveal screens.
- The joke is always the bad disguise, never faith or prayer.
- Instructions stay in plain language and start with the point of the game: you are all nuns, except for one impostor. Call the players who know the word "nuns". "How to play" gives the goal, setup, each round, a short example and the points, in that order. The theme lives in names and buttons.
- Readable in a dim room and on small phones, with WCAG AA contrast.
- Put "None the Wiser" in the page description, so people who only hear the name can find it.

## Done when

- Across many simulated games, all phones agree on everything they calculate.
- There is always exactly one impostor, and impostors, starters and words are spread evenly.
- Every theme has 16 different words, and only chosen themes ever appear.
- Phones given the same outcomes show the same scores, including after an outcome is changed.
- Fixed test games always give the same recorded results.
- A full game works with at least one iPhone and one Android phone.
- Real groups have played full games with 3 players and with 6 or more, recording how often the impostor wins.

## Accepted limits

A player can cheat by picking another name. The app cannot spot two players who pick the same name. A phone that loses its saved game cannot rejoin partway through, so the group starts a new game. Changing the players, rounds or themes means starting a new game.

## Licenses

Code: MIT. Rules, themes, cover stories and art: CC BY-SA 4.0.
