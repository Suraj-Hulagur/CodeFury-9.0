const fs = require('fs');

const filepath = 'src/App.jsx';
const lines = fs.readFileSync(filepath, 'utf-8').split('\n');
let out = [];
let inConflict = false;
let isOurs = false;
let conflictNum = 1;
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
        
        // Custom resolutions based on conflict number
        if (conflictNum === 1) {
            out.push(...theirs); // Use main's auth logic
        } else if (conflictNum === 2) {
            // Merge scroll logics
            out.push(...theirs); 
        } else if (conflictNum === 3) {
            out.push(...ours);
            out.push(...theirs);
        } else if (conflictNum === 4) {
            // Replace TopNavbar props in ours with theirs props
            let merged = ours.join('\n').replace(
                /<TopNavbar[\s\S]*?\/>/,
                theirs.join('\n').match(/<TopNavbar[\s\S]*?\/>/)[0]
            );
            out.push(...merged.split('\n'));
        } else if (conflictNum === 5) {
            out.push(...ours);
            out.push(...theirs);
        } else if (conflictNum === 6) {
            // Keep ours wrapper, but inject SmartDoc
            let oursText = ours.join('\n');
            oursText = oursText.replace('<DocumentReader t={t} lang={lang} speakFeedback={speakFeedback} />', '<SmartDoc t={t} lang={lang} speakFeedback={speakFeedback} />');
            out.push(...oursText.split('\n'));
        }
        
        conflictNum++;
        ours = [];
        theirs = [];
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
console.log('App.jsx merged successfully!');
