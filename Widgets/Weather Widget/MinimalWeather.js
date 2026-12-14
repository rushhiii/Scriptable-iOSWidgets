// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: deep-blue; icon-glyph: sun;

// OpenWeather API key (free plan): https://home.openweathermap.org/api_keys
// Either paste it in place of YOUR_FREE_API_KEY below, or store it once in the
// Keychain so the script holds no secret:  Keychain.set("openweather_api_key", "your-key")
const API_KEY = Keychain.contains("openweather_api_key")
    ? Keychain.get("openweather_api_key").trim()
    : "YOUR_FREE_API_KEY";
const WEATHER_UNITS = "metric"; // Use "imperial" for Fahrenheit 

// Colors and styling 
const DARK_BG_COLOR = new Color("#000000"); 
const GRAY_TEXT_COLOR = new Color("#9B9B9B"); 
const WHITE_TEXT_COLOR = new Color("#FFFFFF"); 
const GOLD_TEXT_COLOR = new Color("#FFD700"); 

// Gradient background colors (adjust as needed) 
const testGradientClr = [ 
    new Color("#202020"), // Darker gray 
    // new Color("#2B2B2B"), // Black 
    new Color("#000000") // Black 
]; 

const blackBlueGradientClr = [ 
    new Color("#000000"), // Darker black 
    new Color("#111827"), // Medium blue 
]; 

const lightDarkBlueGradientClr = [ 
    new Color("#1E293B"), // Darker blue 
    new Color("#374151"), // Medium gray 
]; 

// Font settings 
const MAX_FONT_SIZE = 23; 
const MIN_FONT_SIZE = 17; 
const CHAR_WIDTH_RATIO = 0.4375; // Approximate character width ratio 
// const CHAR_WIDTH_RATIO = 0.5375; // Approximate character width ratio 

let MAX_WIDTH = getWidgetWidth();  // Adjust based on widget width 

// Function to determine widget width 
function getWidgetWidth() { 
    switch (config.widgetFamily) { 
        case "small": return 140; 
        case "medium": return 329; 
        case "large": return 687; 
        default: return 140; 
    } 
} 

// Function to estimate text width 
function estimateTextWidth(text, fontSize) { 
    return text.length * (fontSize * CHAR_WIDTH_RATIO); 
} 

// Function to determine the best font size 
function determineFontSize(city, description) { 
    let fontSize = MAX_FONT_SIZE; 

    // Adjust based on first word of description 
    let firstWord = description.split(" ")[0]; 
    let specialWords = ["rainy", "cold", "broken", "clouds", "light", "snow", "rain", "mist", "fog"];     
    // Adjust based on city name length 
    if (city.length > 7)  { 
        fontSize = Math.max(fontSize - 5, MIN_FONT_SIZE); 
    } 

    if (specialWords.includes(firstWord)) { 
        fontSize = Math.min(fontSize, 20); // Moderate reduction 
    } else if (firstWord.length > 6) { 
        fontSize = Math.min(fontSize, 18); // For longer first words like "overcast" 
    } 

    return fontSize; 
} 

// Function to get current location 
async function getCurrentLocation() { 
    try { 
        const location = await Location.current(); 
        return location ? { latitude: location.latitude, longitude: location.longitude } : null; 
    } catch (error) { 
        console.error("Error getting location:", error); 
        return null; 
    } 
} 

// Function to fetch weather data 
async function fetchWeatherData(latitude, longitude) { 
    // example
    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${API_KEY}&units=${WEATHER_UNITS}`; 
    try { 

         
        const request = new Request(url); 
        const response = await request.loadJSON(); 
        if (response.cod === 200) { 
            return { 
                // temperature: Math.round(response.main.temp),
                temperature: Math.round(response.main.feels_like),
                description: response.weather[0].description.toLowerCase(), 
                city: response.name, 
            }; 
        } 
         


    } catch (error) { 
        console.error("Error fetching weather data:", error); 
    } 

} 

// Function to create a gradient background 
function createGradientBackground(widget, colors) { 
    const gradient = new LinearGradient(); 
    gradient.colors = colors; 
    gradient.locations = [0, 1]; 
    widget.backgroundGradient = gradient; 
} 


// Create widget 
async function createWidget() { 
    const widget = new ListWidget(); 
    // widget.backgroundColor = DARK_BG_COLOR; // solid background
   
    createGradientBackground(widget, testGradientClr); // Apply the gradient background


    // Set the refresh interval (every 30 minutes) 
    let refreshInterval = 30 * 60 * 1000; // 30 minutes in milliseconds 
    widget.refreshAfterDate = new Date(Date.now() + refreshInterval); 

    const location = await getCurrentLocation(); 
    const weather = location ? await fetchWeatherData(location.latitude, location.longitude) : null; 

    if (!weather) { 
        let errorText = widget.addText("Could not get location."); 
        errorText.textColor = Color.red(); 
        errorText.font = Font.systemFont(14); 
        return widget; 
    } 

    // Determine dynamic font size 
    let fontSize = determineFontSize(weather.city, weather.description); 
    let font = Font.mediumSystemFont(fontSize); 

    // First Row: "It's X° now" 
    let stack = widget.addStack(); 
    stack.layoutHorizontally(); 
     
    let text1 = stack.addText("It's "); 
    text1.textColor = GRAY_TEXT_COLOR; 
    text1.font = Font.boldSystemFont(fontSize); 

    let tempText = stack.addText(`${weather.temperature}° `); 
    tempText.textColor = WHITE_TEXT_COLOR; 
    tempText.font = Font.boldSystemFont(fontSize); 

    let text2 = stack.addText("now"); 
    text2.textColor = GRAY_TEXT_COLOR; 
    text2.font = Font.boldSystemFont(fontSize); 

    widget.addSpacer(2); 

    // Second Row: "in City." 
    let stack2 = widget.addStack(); 
    stack2.layoutHorizontally(); 

    let text3 = stack2.addText("in "); 
    text3.textColor = GRAY_TEXT_COLOR; 
    text3.font = Font.boldSystemFont(fontSize); 

    let cityName = weather.city; 
    if (cityName.includes(" ")) { 
        cityName = cityName.split(" ")[0]; // Take only the first word of city name 
    } 

    let cityText = stack2.addText(`${cityName}.`); 
    cityText.textColor = GOLD_TEXT_COLOR; 
    cityText.font = Font.boldSystemFont(fontSize); 

    widget.addSpacer(2); 


    // Process Weather Description
    // This improved logic tokenizes the description robustly (keeps punctuation and hyphens),
    // wraps tokens to widget width, and handles special cases while preserving the
    // existing display format and commented testing blocks.
    let description = (weather.description || "").toLowerCase();

    // Tokenize but preserve punctuation like commas, dashes, and parentheses as part of tokens
    // tokens will include words, hyphenated words, and punctuation-attached words
    function tokenize(desc) {
        // Match sequences of letters/numbers/-,', or sequences of punctuation
        // This keeps things like "light-intensity" together and treats "," or ")" attached
        const re = /[\w'-]+|[.,():/]+/g;
        let m;
        const out = [];
        while ((m = re.exec(desc)) !== null) {
            out.push(m[0]);
        }
        return out;
    }

    // Render tokens with wrapping into the widget
    function renderWrappedTokens(tokens, leadingText) {
        let stack = widget.addStack();
        stack.layoutHorizontally();

        let lead = stack.addText(leadingText);
        lead.textColor = GRAY_TEXT_COLOR;
        lead.font = Font.boldSystemFont(fontSize);

        let currentStack = stack;
        let currentWidth = estimateTextWidth(leadingText, fontSize);

        for (let i = 0; i < tokens.length; i++) {
            let token = tokens[i];

            // If token is a punctuation-only token (like ","), attach it to previous token if possible
            // but for simplicity we'll treat punctuation as own token width and rendering
            const displayToken = (i === tokens.length - 1) ? token + (/[.!?]$/.test(token) ? "" : ".") : token + " ";

            let tokenWidth = estimateTextWidth(displayToken, fontSize);

            if (currentWidth + tokenWidth >= MAX_WIDTH) {
                currentStack = widget.addStack();
                currentStack.layoutHorizontally();
                currentWidth = 0;
            }

            let t = currentStack.addText(displayToken);
            t.textColor = WHITE_TEXT_COLOR;
            t.font = Font.boldSystemFont(fontSize);

            currentWidth += tokenWidth;
        }
    }

    const tokens = tokenize(description);

    // Special-case words that should trigger slightly different layout
    let specialCases = ["scattered", "moderate"]; // keep as testing list (can expand)

    // Detect if any token (word) matches a special case
    const isSpecialCase = tokens.some(t => specialCases.includes(t.replace(/[.,():/]/g, "")));

    if (isSpecialCase) {
        // For special cases, keep the "Will be " prefix, then find a long token to emphasize.
        // If a long token exists, put it on its own 
        const longTokenIndex = tokens.findIndex(t => t.replace(/[.,():/]/g, "").length >= 8);

        // Add leading line with "Will be " (we'll render following content after)
        let descLine = widget.addStack();
        descLine.layoutHorizontally();
        let willBe = descLine.addText("Will be ");
        willBe.textColor = GRAY_TEXT_COLOR;
        willBe.font = Font.boldSystemFont(fontSize);

        if (longTokenIndex !== -1) {
            // Show the long token on the next line alone (or as a chunk)
            let longToken = tokens[longTokenIndex];
            let longText = widget.addText(longToken);
            longText.font = Font.boldSystemFont(fontSize);
            longText.textColor = WHITE_TEXT_COLOR;

            // Render remaining tokens after the emphasized token with wrapping
            const remaining = tokens.slice(longTokenIndex + 1).filter(Boolean);
            if (remaining.length) renderWrappedTokens(remaining, "");
        } else {
            // Fall back to normal wrapped rendering if no long token found
            renderWrappedTokens(tokens, "");
        }
    } else {
        // Normal case: render tokens with "Will be " prefix and wrap as needed
        renderWrappedTokens(tokens, "Will be ");
    }



    return widget; 
} 

// Run the script 
const widget = await createWidget(); 

if (config.runsInWidget) { 
    Script.setWidget(widget); 
} else { 
    widget.presentSmall(); 
} 

Script.complete();