use std::io::Write;

use serde::Serialize;

use crate::cli::MethodsArgs;
use crate::domain::method::{MethodGroup, MethodKind};
use crate::error::{Error, Result, io_error};
use crate::store::{self, MethodDoc};

#[derive(Debug, Serialize)]
struct ShowReport<'a> {
    key: &'a str,
    name: &'a str,
    use_for: &'a str,
    when: &'a str,
    founder_phrase: &'a str,
    body: &'a str,
}

/// Prints the method map, or one method's full teaching.
///
/// The map costs a few hundred tokens; a single method a few hundred more.
/// Agents navigate here instead of reading every guide file.
///
/// # Errors
///
/// Returns an error when the project is uninitialized, a method file is
/// invalid, or the key is unknown.
pub fn run(args: &MethodsArgs, output: &mut impl Write) -> Result<()> {
    store::ensure_initialized(&args.path)?;
    let docs = store::load_methods(&args.path)?;

    if let Some(key) = &args.key {
        let doc = docs
            .iter()
            .find(|doc| &doc.front.key == key)
            .ok_or_else(|| Error::MethodNotFound(key.clone()))?;
        return show(doc, args.json, output);
    }
    map(&docs, args.json, output)
}

fn show(doc: &MethodDoc, json: bool, output: &mut impl Write) -> Result<()> {
    if json {
        let report = ShowReport {
            key: &doc.front.key,
            name: &doc.front.name,
            use_for: &doc.front.use_for,
            when: &doc.front.when,
            founder_phrase: &doc.front.founder_phrase,
            body: &doc.body,
        };
        writeln!(output, "{}", serde_json::to_string_pretty(&report)?)
            .map_err(io_error("<stdout>"))?;
        return Ok(());
    }
    writeln!(output, "{} ({})", doc.front.name, doc.front.key).map_err(io_error("<stdout>"))?;
    writeln!(output, "Use for: {}", doc.front.use_for).map_err(io_error("<stdout>"))?;
    writeln!(output, "When: {}", doc.front.when).map_err(io_error("<stdout>"))?;
    writeln!(output, "Founder hears: {}", doc.front.founder_phrase)
        .map_err(io_error("<stdout>"))?;
    writeln!(output, "{}", doc.body.trim_start_matches('\n')).map_err(io_error("<stdout>"))?;
    Ok(())
}

fn map(docs: &[MethodDoc], json: bool, output: &mut impl Write) -> Result<()> {
    if json {
        let fronts: Vec<_> = docs.iter().map(|doc| &doc.front).collect();
        writeln!(output, "{}", serde_json::to_string_pretty(&fronts)?)
            .map_err(io_error("<stdout>"))?;
        return Ok(());
    }
    writeln!(
        output,
        "Method map. These triggers are permission, not a checklist. The current guide's method budget overrides every When line. Run `sfk methods <key>` only when its trigger is true and its output changes the next action.\nMethod names never reach the founder; each method carries its founder-facing wording."
    )
    .map_err(io_error("<stdout>"))?;
    for group in MethodGroup::ALL {
        let members: Vec<&MethodDoc> = docs.iter().filter(|doc| doc.front.group == group).collect();
        if members.is_empty() {
            continue;
        }
        writeln!(output, "\n{group}:").map_err(io_error("<stdout>"))?;
        for doc in members {
            let marker = match doc.front.kind {
                MethodKind::Method => "",
                MethodKind::Habit => " (habit)",
            };
            writeln!(
                output,
                "  {key}{marker} — {use_for}.\n      When: {when}",
                key = doc.front.key,
                use_for = doc.front.use_for,
                when = doc.front.when,
            )
            .map_err(io_error("<stdout>"))?;
        }
    }
    Ok(())
}
