import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import { createClient } from "@supabase/supabase-js";
import "./style.css";

const teams = [
  { id: "daeyoung-youngjun", name: "대영 · 영준" },
  { id: "daewoong-siwan", name: "대웅 · 시완" },
  { id: "dou", name: "도우" },
  { id: "doyoon", name: "도윤" },
  { id: "jinhyun", name: "진현" },
  { id: "taeyoon", name: "태윤" }
];

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = url && key ? createClient(url, key) : null;

const VOTER_ID_KEY = "geumseong_superstar_voter_id";
const VOTED_KEY = "geumseong_superstar_voted";

function getBrowserVoterId() {
  let id = localStorage.getItem(VOTER_ID_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(VOTER_ID_KEY, id);
  }
  return id;
}

function App() {
  const [selected, setSelected] = useState("");
  const [status, setStatus] = useState(
    localStorage.getItem(VOTED_KEY) === "yes" ? "done" : "idle"
  );
  const [message, setMessage] = useState(
    localStorage.getItem(VOTED_KEY) === "yes"
      ? "이 브라우저에서는 이미 투표가 완료되었습니다."
      : ""
  );

  async function submitVote(e) {
    e.preventDefault();

    if (!supabase) {
      setStatus("error");
      setMessage("사이트 데이터베이스 설정이 아직 완료되지 않았습니다.");
      return;
    }
    if (!selected) {
      setStatus("error");
      setMessage("참가팀을 선택해 주세요.");
      return;
    }
    if (localStorage.getItem(VOTED_KEY) === "yes") {
      setStatus("done");
      setMessage("이 브라우저에서는 이미 투표가 완료되었습니다.");
      return;
    }

    setStatus("loading");
    setMessage("");

    const { data, error } = await supabase.rpc("cast_vote", {
      p_voter_token: getBrowserVoterId(),
      p_team_id: selected
    });

    if (error) {
      setStatus("error");
      setMessage("투표 처리 중 문제가 발생했습니다. 잠시 후 다시 시도해 주세요.");
      return;
    }

    if (data === "already_voted") {
      localStorage.setItem(VOTED_KEY, "yes");
      setStatus("done");
      setMessage("이미 투표가 완료된 브라우저입니다.");
    } else if (data === "invalid_team" || data === "invalid_token") {
      setStatus("error");
      setMessage("투표 정보를 확인할 수 없습니다. 관리자에게 문의해 주세요.");
    } else if (data === "ok") {
      localStorage.setItem(VOTED_KEY, "yes");
      setStatus("done");
      setMessage("투표가 정상적으로 완료되었습니다. 참여해 주셔서 감사합니다!");
    } else {
      setStatus("error");
      setMessage("투표 결과를 확인하지 못했습니다. 관리자에게 문의해 주세요.");
    }
  }

  return <main className="page">
    <header className="hero">
      <div className="eyebrow">GEUMSEONG HIGH SCHOOL</div>
      <h1>금성고 슈퍼스타</h1>
      <p>인기상 투표</p>
      <span className="live">VOTING</span>
    </header>

    <section className="panel">
      {status === "done" ? <div className="success">
        <div className="check">✓</div>
        <h2>투표 완료!</h2>
        <p>{message}</p>
      </div> : <form onSubmit={submitVote}>
        <h2>마음에 드는 팀을 선택해 주세요</h2>
        <p className="hint">한 팀을 선택해 투표할 수 있습니다.</p>
        <label>참가팀 선택</label>
        <div className="teams">
          {teams.map((team, i) => <button type="button" key={team.id}
            className={`team ${selected === team.id ? "selected" : ""}`}
            onClick={() => setSelected(team.id)} aria-pressed={selected === team.id}>
            <span className="team-no">TEAM 0{i + 1}</span>
            <strong>{team.name}</strong>
            <span className="radio">{selected === team.id ? "✓" : ""}</span>
          </button>)}
        </div>
        {message && <div className="notice">{message}</div>}
        <button className="submit" type="submit" disabled={status === "loading"}>
          {status === "loading" ? "투표 처리 중..." : "투표하기"}
        </button>
        <p className="footnote">같은 브라우저에서는 한 번만 투표할 수 있습니다.</p>
      </form>}
    </section>
    <footer>금성고 슈퍼스타 · 공식 인기상 투표</footer>
  </main>;
}

createRoot(document.getElementById("root")).render(<App />);
