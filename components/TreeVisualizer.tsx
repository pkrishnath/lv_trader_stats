import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { ScenarioNode, SelectionPath } from '../types';

interface TreeVisualizerProps {
  data: ScenarioNode;
  selection: SelectionPath;
}

const TreeVisualizer: React.FC<TreeVisualizerProps> = ({ data, selection }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const zoomRef = useRef<d3.ZoomBehavior<SVGSVGElement, unknown> | null>(null);

  // Helper to manage zoom programmatically
  const handleZoom = (factor: number) => {
    if (!svgRef.current || !zoomRef.current) return;
    d3.select(svgRef.current)
      .transition()
      .duration(300)
      .call(zoomRef.current.scaleBy, factor);
  };

  const handleReset = () => {
     if (!svgRef.current || !zoomRef.current || !wrapperRef.current) return;
     const width = wrapperRef.current.clientWidth;
     const t = d3.zoomIdentity.translate(width / 2, 50).scale(0.8);
     d3.select(svgRef.current)
        .transition()
        .duration(750)
        .call(zoomRef.current.transform, t);
  };

  useEffect(() => {
    if (!svgRef.current || !wrapperRef.current || !data) return;

    const width = wrapperRef.current.clientWidth;
    const height = wrapperRef.current.clientHeight;
    
    // Clean up
    d3.select(svgRef.current).selectAll("*").remove();

    // 1. Setup SVG and Group
    const svg = d3.select(svgRef.current)
      .attr("width", width)
      .attr("height", height)
      .attr("viewBox", [0, 0, width, height])
      .style("cursor", "grab");

    const g = svg.append("g");

    // 2. Setup Zoom
    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.1, 2])
      .on("zoom", (event) => {
        g.attr("transform", event.transform);
      });

    svg.call(zoom);
    zoomRef.current = zoom;

    // 3. Process Data & Layout
    const root = d3.hierarchy(data);
    
    // Use nodeSize for vertical layout to prevent overlapping
    // [width_spacing, height_spacing]
    const treeLayout = d3.tree<ScenarioNode>()
        .nodeSize([180, 120]); 

    treeLayout(root);

    // 4. Determine Active Nodes
    const isInSelectedPath = (d: d3.HierarchyNode<ScenarioNode>) => {
        if (!d) return false;
        // Root is always active
        if (d.depth === 0) return true;
        
        const node = d.data;
        
        // Check levels corresponding to depth
        // Depth 1: Asia Range
        if (d.depth === 1 && node.condition === selection.asiaRange) return true;
        
        // Depth 2: Pre-London Open
        if (d.depth === 2 && d.parent && isInSelectedPath(d.parent) && node.condition === selection.preLondonOpen) return true;
        
        // Depth 3: Pre-London Sweep
        if (d.depth === 3 && d.parent && isInSelectedPath(d.parent) && node.condition === selection.preLondonSweep) return true;

        // Depth 4: London Open
        if (d.depth === 4 && d.parent && isInSelectedPath(d.parent) && node.condition === selection.londonOpen) return true;

        // Depth 5: London Sweep
        if (d.depth === 5 && d.parent && isInSelectedPath(d.parent) && node.condition === selection.londonSweep) return true;
        
        // Depth 6: NY Open
        if (d.depth === 6 && d.parent && isInSelectedPath(d.parent) && node.condition === selection.nyOpen) return true;

        // Depth 7: NY Sweep
        if (d.depth === 7 && d.parent && isInSelectedPath(d.parent) && node.condition === selection.nySweep) return true;

        return false;
    };

    // 5. Draw Links (Vertical)
    svg.append("defs").append("marker")
        .attr("id", "arrow")
        .attr("viewBox", "0 -5 10 10")
        .attr("refX", 0)
        .attr("refY", 0)
        .attr("markerWidth", 6)
        .attr("markerHeight", 6)
        .attr("orient", "auto")
        .append("path")
        .attr("d", "M0,-5L10,0L0,5")
        .attr("fill", "#475569");

    g.selectAll(".link")
      .data(root.links())
      .enter()
      .append("path")
      .attr("class", "link")
      .attr("fill", "none")
      .attr("stroke", (d) => isInSelectedPath(d.target) ? "#10b981" : "#334155")
      .attr("stroke-width", (d) => isInSelectedPath(d.target) ? 2 : 1)
      .attr("d", d3.linkVertical<d3.HierarchyPointLink<ScenarioNode>, d3.HierarchyPointNode<ScenarioNode>>()
        .x(d => d.x)
        .y(d => d.y)
      );

    // 6. Draw Nodes
    const node = g.selectAll(".node")
      .data(root.descendants())
      .enter()
      .append("g")
      .attr("class", "node")
      .attr("transform", (d) => `translate(${d.x},${d.y})`);

    // Node Shapes
    node.append("rect")
      .attr("width", 160)
      .attr("height", 40)
      .attr("x", -80)
      .attr("y", -20)
      .attr("rx", 4)
      .attr("fill", (d) => isInSelectedPath(d) ? "#1e293b" : "#0f172a")
      .attr("stroke", (d) => isInSelectedPath(d) ? "#10b981" : "#1e293b")
      .attr("stroke-width", (d) => isInSelectedPath(d) ? 2 : 1)
      .style("filter", (d) => isInSelectedPath(d) ? "drop-shadow(0 4px 6px rgba(16, 185, 129, 0.1))" : "none");

    // Labels
    node.append("text")
      .attr("dy", "0.31em")
      .attr("text-anchor", "middle")
      .text((d) => d.data.label)
      .style("font-size", "9px")
      .style("font-weight", (d) => isInSelectedPath(d) ? "600" : "400")
      .style("fill", (d) => isInSelectedPath(d) ? "#f1f5f9" : "#64748b")
      .style("pointer-events", "none")
      .call(wrap, 150);

    // Initial Center Position
    svg.call(zoom.transform, d3.zoomIdentity.translate(width / 2, 50).scale(0.85));

    // Helper: Wrap Text
    function wrap(text: any, width: number) {
        text.each(function(this: any) {
            const text = d3.select(this);
            const words = text.text().split(/\s+/).reverse();
            let word;
            let line: any[] = [];
            let lineNumber = 0;
            const lineHeight = 1.1; // ems
            const y = text.attr("y");
            const dy = parseFloat(text.attr("dy"));
            let tspan = text.text(null).append("tspan").attr("x", 0).attr("y", y).attr("dy", dy + "em");
            
            while (word = words.pop()) {
                line.push(word);
                tspan.text(line.join(" "));
                if (tspan.node()!.getComputedTextLength() > width) {
                    line.pop();
                    tspan.text(line.join(" "));
                    line = [word];
                    tspan = text.append("tspan").attr("x", 0).attr("y", y).attr("dy", ++lineNumber * lineHeight + dy + "em").text(word);
                }
            }
        });
    }

  }, [data, selection]);

  return (
    <div className="relative w-full h-full min-h-[500px] bg-slate-950 rounded-lg border border-slate-800 overflow-hidden group" ref={wrapperRef}>
        
        {/* Zoom Controls */}
        <div className="absolute bottom-4 right-4 flex flex-col gap-2 z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <button 
                onClick={() => handleZoom(1.2)}
                className="p-2 bg-slate-800 text-slate-300 rounded-full hover:bg-indigo-600 hover:text-white border border-slate-700 shadow-lg transition-all"
                title="Zoom In"
            >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
            </button>
            <button 
                onClick={() => handleZoom(0.8)}
                className="p-2 bg-slate-800 text-slate-300 rounded-full hover:bg-indigo-600 hover:text-white border border-slate-700 shadow-lg transition-all"
                title="Zoom Out"
            >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" /></svg>
            </button>
            <button 
                onClick={handleReset}
                className="p-2 bg-slate-800 text-slate-300 rounded-full hover:bg-indigo-600 hover:text-white border border-slate-700 shadow-lg transition-all"
                title="Reset View"
            >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" /></svg>
            </button>
        </div>

        <div className="absolute top-4 left-4 bg-slate-900/90 backdrop-blur px-3 py-1.5 rounded border border-slate-700 z-10 shadow-sm pointer-events-none">
            <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></span>
                <span className="text-xs font-mono text-slate-300 uppercase tracking-wider">Top-Down Map</span>
            </div>
        </div>

      <svg 
        ref={svgRef} 
        className="w-full h-full active:cursor-grabbing"
      ></svg>
    </div>
  );
};

export default TreeVisualizer;