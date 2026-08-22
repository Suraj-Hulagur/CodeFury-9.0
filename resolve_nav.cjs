const fs = require('fs');

const filepath = 'src/components/TopNavbar.jsx';
const lines = fs.readFileSync(filepath, 'utf-8').split('\n');
let out = [];
let inConflict = false;
let isOurs = false;
let ours = [];
let theirs = [];

for (const line of lines) {
    if (line.startsWith('<<<<<<<')) {
        inConflict = true;
        isOurs = true;
        continue;
    } else if (line.startsWith('=======')) {
        isOurs = false;
        continue;
    } else if (line.startsWith('>>>>>>>')) {
        inConflict = false;
        
        // We want Rithya's layout (ours), but we need to inject Akash's Voice/Auth buttons into navbar-actions
        // Theirs has: voiceNavEnabled, setVoiceNavEnabled, etc in the function arguments.
        // And it has buttons in the JSX.
        
        // 1. Merge function arguments
        let oursStr = ours.join('\n');
        oursStr = oursStr.replace('toggleAccessDrawer', 'toggleAccessDrawer,\n  voiceNavEnabled,\n  setVoiceNavEnabled,\n  voiceGuidanceEnabled,\n  setVoiceGuidanceEnabled,\n  speakFeedback,\n  isClerkActive = false,\n  clerkUserButton = null');
        
        // 2. Inject Akash's buttons into Rithya's navbar-actions
        // Akash's buttons are: Voice Scrolling, Voice Guidance, Clerk
        // We will just replace Rithya's navbar-actions with Akash's navbar-actions plus Rithya's Accessibility toggle
        
        const theirActionsMatch = theirs.join('\n').match(/<div className="navbar-actions">([\s\S]*?)<\/div>\s*$/);
        if (theirActionsMatch) {
            let theirActions = theirActionsMatch[1];
            // Add Rithya's a11y toggle
            theirActions += `\n          {/* Accessibility toggle button [=] */}
          <button 
            type="button" 
            className="a11y-toggle-btn"
            onClick={toggleAccessDrawer}
            title="Toggle Accessibility Settings"
            style={{ width: '38px', height: '38px', borderRadius: '6px', border: '1.5px solid rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.02)', color: 'var(--neon-cyan)', cursor: 'pointer' }}
          >
            <i className="fa-solid fa-universal-access"></i>
          </button>`;
            oursStr = oursStr.replace(/<div className="navbar-actions"[\s\S]*?<\/div>/, `<div className="navbar-actions" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>${theirActions}\n        </div>`);
        }
        
        out.push(...oursStr.split('\n'));
        continue;
    }
    
    if (inConflict) {
        if (isOurs) ours.push(line);
        else theirs.push(line);
    } else {
        out.push(line);
    }
}

fs.writeFileSync(filepath, out.join('\n'), 'utf-8');
console.log('TopNavbar.jsx merged successfully!');
